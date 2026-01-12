import { useCallback, useEffect, useRef, useState } from "react";
import { getWithAuth } from "@/lib/fetchWithAuth";
import { getApiUrl } from "@/lib/apiConfig";
import type { Vehicle } from "@/types/domain";
import { Client, type Frame, type Message } from "@stomp/stompjs";

// Export Vehicle type from here for compatibility
export type { Vehicle };

// Minimal typing for SockJS injected globally at runtime
type SockJSConstructor = new (url: string) => unknown;

function sockJsHttpUrl(path: string): string {
    return new URL(getApiUrl(path)).toString();
}

export function useVehicles() {
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const reconnectTimerRef = useRef<number | null>(null);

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

    // --- WebSocket / STOMP (temps réel) ---
    useEffect(() => {
        const SockJSCtor = (window as unknown as { SockJS?: SockJSConstructor }).SockJS;

        if (!SockJSCtor) {
            console.warn("[useVehicles] SockJS not available on window, skipping WebSocket connection");
            return;
        }

        const url = sockJsHttpUrl("/api/ws");
        const RECONNECT_MS = 5000;

        let isDisposed = false;
        let client: Client | null = null;

        const clearReconnectTimer = () => {
            if (reconnectTimerRef.current !== null) {
                window.clearTimeout(reconnectTimerRef.current);
                reconnectTimerRef.current = null;
            }
        };

        const scheduleReconnect = () => {
            if (isDisposed) return;
            if (reconnectTimerRef.current !== null) return; // déjà planifié
            reconnectTimerRef.current = window.setTimeout(() => {
                reconnectTimerRef.current = null;
                if (!isDisposed) connect();
            }, RECONNECT_MS);
            console.warn(`[useVehicles] Reconnexion planifiée dans ${RECONNECT_MS}ms`);
        };

        const connect = () => {
            clearReconnectTimer();

            console.log("🔌 Connexion WebSocket (SockJS)...", url);

            client = new Client();

            // inject webSocketFactory (SockJS)
            (client as unknown as { webSocketFactory?: () => WebSocket }).webSocketFactory = () =>
                new SockJSCtor(url) as unknown as WebSocket;

            client.onConnect = (_frame?: Frame) => {
                console.log("✅ WebSocket Véhicules Connecté !");
                clearReconnectTimer();

                client?.subscribe("/topic/vehicles-update", (message: Message) => {
                    if (!message.body) return;

                    try {
                        const updatedVehicle = JSON.parse(message.body) as Vehicle;

                        setVehicles((prev) => {
                            const index = prev.findIndex((v) => v.id === updatedVehicle.id);
                            if (index !== -1) {
                                const next = [...prev];
                                next[index] = updatedVehicle;
                                return next;
                            }
                            return [...prev, updatedVehicle];
                        });
                    } catch (err: unknown) {
                        console.error("[useVehicles] Erreur parsing WS:", err);
                    }
                });
            };

            client.onStompError = (frame?: Frame) => {
                const msg = frame?.headers?.message;
                console.warn("[useVehicles] Erreur STOMP:", msg);
                // on tente une reconnexion
                scheduleReconnect();
            };

            // selon versions, ces callbacks existent ou non; on ne les utilise pas pour rester compatible.
            // on se contente de reconnecter en cas d'erreur STOMP ou de désactivation.

            client.activate();
        };

        connect();

        return () => {
            isDisposed = true;
            clearReconnectTimer();
            if (client) {
                client.deactivate();
                client = null;
            }
        };
    }, []);

    return { vehicles, loading, error, refetch: fetchVehicles };
}
