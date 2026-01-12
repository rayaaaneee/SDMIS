import { useCallback, useEffect, useState } from "react";
// Vos imports d'origine (on ne les change pas !)
import { getWithAuth } from "@/lib/fetchWithAuth";
import { getApiUrl } from "@/lib/apiConfig";
import type { Vehicle } from "@/types/domain";

// Imports pour le WebSocket
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

export type { Vehicle };

export function useVehicles() {
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // --- VOTRE LOGIQUE ORIGINALE (INCHANGÉE) ---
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
        } catch (e) {
            if (signal?.aborted) return;

            const errorMsg = e instanceof Error ? e.message : "Erreur de chargement des véhicules";
            setError(errorMsg);
            setVehicles([]);
            console.error("[Vehicles] error:", errorMsg);
        } finally {
            setLoading(false);
        }
    }, []);

    // Chargement initial (INCHANGÉ)
    useEffect(() => {
        const controller = new AbortController();
        fetchVehicles(controller.signal);
        return () => controller.abort();
    }, [fetchVehicles]);

    // --- AJOUT : MISE À JOUR TEMPS RÉEL (WEBSOCKET) ---
    useEffect(() => {
        // On construit l'URL WebSocket en se basant sur la config API si possible, 
        // sinon on tape sur le port 8081 par défaut.
        const wsUrl = 'http://localhost:8081/ws'; 
        
        console.log("🔌 Connexion WebSocket...", wsUrl);

        const client = new Client({
            webSocketFactory: () => new SockJS(wsUrl),
            reconnectDelay: 5000,
            onConnect: () => {
                console.log("✅ WebSocket Véhicules Connecté !");

                // On écoute les mises à jour venant du VehicleController.kt
                client.subscribe('/topic/vehicles-update', (message) => {
                    if (message.body) {
                        try {
                            const updatedVehicle: Vehicle = JSON.parse(message.body);
                            
                            // On met à jour la liste locale sans recharger
                            setVehicles((prevVehicles) => {
                                const index = prevVehicles.findIndex(v => v.id === updatedVehicle.id);
                                if (index !== -1) {
                                    // Remplacement (mise à jour position/statut)
                                    const newList = [...prevVehicles];
                                    newList[index] = updatedVehicle;
                                    return newList;
                                } else {
                                    // Nouveau véhicule
                                    return [...prevVehicles, updatedVehicle];
                                }
                            });
                        } catch (err) {
                            console.error("Erreur WS:", err);
                        }
                    }
                });
            },
            onStompError: (frame) => {
                console.warn('Erreur STOMP (peut être ignoré au démarrage):', frame.headers['message']);
            }
        });

        client.activate();

        return () => {
            client.deactivate();
        };
    }, []);

    return { vehicles, loading, error, refetch: fetchVehicles };
}