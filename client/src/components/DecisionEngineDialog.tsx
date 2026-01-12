import { useCallback, useEffect, useState } from "react";
import { getWithAuth } from "@/lib/fetchWithAuth";
import { getApiUrl } from "@/lib/apiConfig";
import type { Vehicle } from "@/types/domain";
import { Client, type Frame, type Message } from "@stomp/stompjs";

// Export Vehicle type from here for compatibility
export type { Vehicle };

// Minimal typing for SockJS injected globally at runtime
type SockJSConstructor = new (url: string) => unknown;

function sockJsHttpUrl(path: string): string {
  // getApiUrl("/api/ws") -> https://host/api/ws
  // SockJS wants http(s) url (not ws://)
  return new URL(getApiUrl(path)).toString();
}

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

      const errorMsg = e instanceof Error ? e.message : "Erreur de chargement des véhicules";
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
    console.log("🔌 Connexion WebSocket (SockJS)...", url);

    const client = new Client();

    const clientWithWsFactory = client as Client & { webSocketFactory?: () => WebSocket };
    clientWithWsFactory.webSocketFactory = () => new SockJSCtor(url) as unknown as WebSocket;

    // client.reconnectDelay = 5000;

    client.onConnect = (_frame?: Frame) => {
      console.log("✅ WebSocket Véhicules Connecté !");

      client.subscribe("/topic/vehicles-update", (message: Message) => {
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
    };

    client.activate();

    return () => {
      client.deactivate();
    };
  }, []);

  return { vehicles, loading, error, refetch: fetchVehicles };
}
