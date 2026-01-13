import { useCallback, useEffect, useRef, useState } from "react";
import { getWithAuth } from "@/lib/fetchWithAuth";
import { getApiUrl } from "@/lib/apiConfig";
import type { Vehicle } from "@/types/domain";
import { Client, type Message } from "@stomp/stompjs";
import { getWebSocketUrl } from "@/lib/environment";

// Export Vehicle type from here for compatibility
export type { Vehicle };

export function useVehicles() {
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchVehicles = useCallback(async (signal?: AbortSignal) => {
        setLoading(true);
        setError(null);

        try {
            const url = getApiUrl("/api/vehicles");
            console.debug("[Vehicles] fetching from:", url);

            const data = await getWithAuth<Vehicle[]>(url);
            if (signal?.aborted) return;

            const vehiclesList = Array.isArray(data) ? data : [];
            setVehicles(vehiclesList);
            console.debug("[Vehicles] loaded:", vehiclesList.length);
        } catch (e: unknown) {
            if (signal?.aborted) return;

            const errorMsg =
                e instanceof Error ? e.message : "Erreur de chargement des véhicules";
            setError(errorMsg);
            setVehicles([]);
            console.error("[Vehicles] error:", errorMsg);
        } finally {
            setLoading(false);
        }
    }, []);

    // Chargement initial
    useEffect(() => {
        const controller = new AbortController();
        fetchVehicles(controller.signal);
        return () => controller.abort();
    }, [fetchVehicles]);

    // 🆕 Polling de secours (toutes les 5s) si WebSocket ne fonctionne pas
    useEffect(() => {
        const POLL_INTERVAL = 5000; // 5 secondes

        // Vérifier régulièrement si le WebSocket est connecté
        const pollTimer = setInterval(() => {
            console.debug('[useVehicles] 🔄 Polling fallback - rafraîchissement véhicules');
            fetchVehicles();
        }, POLL_INTERVAL);

        return () => clearInterval(pollTimer);
    }, [fetchVehicles]);

    // --- WebSocket / STOMP (temps réel) - Méthode native comme useIncidents ---
    useEffect(() => {
        console.log("🔌 [useVehicles] Initialisation WebSocket...");

        const client = new Client({
            brokerURL: getWebSocketUrl(),
            reconnectDelay: 5000,
            debug: (str: string) => console.debug("[useVehicles STOMP]", str),
        });

        client.onConnect = () => {
            console.log("✅ [useVehicles] WebSocket Véhicules Connecté !");

            client.subscribe("/topic/vehicles-update", (message: Message) => {
                if (!message.body) return;

                try {
                    const updatedVehicle = JSON.parse(message.body) as Vehicle;

                    setVehicles((prev: Vehicle[]) => {
                        const index = prev.findIndex((v: Vehicle) => v.id === updatedVehicle.id);
                        if (index !== -1) {
                            const next = [...prev];
                            next[index] = updatedVehicle;
                            console.debug(`🚗 [useVehicles] Véhicule ${updatedVehicle.id} mis à jour via WS`);
                            return next;
                        }
                        return [...prev, updatedVehicle];
                    });
                } catch (err: unknown) {
                    console.error("[useVehicles] Erreur parsing WS:", err);
                }
            });
        };

        client.onStompError = (frame) => {
            console.error("[useVehicles] ❌ Erreur STOMP:", frame?.headers?.["message"], frame?.body);
        };

        client.activate();

        return () => {
            console.log("[useVehicles] 🔌 Déconnexion WebSocket");
            client.deactivate();
        };
    }, []);

    return { vehicles, loading, error, refetch: fetchVehicles };
}
