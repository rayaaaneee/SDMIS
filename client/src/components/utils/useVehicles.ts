import { useCallback, useEffect, useState } from "react";
import { getWithAuth } from "@/lib/fetchWithAuth";
import { getApiUrl } from "@/lib/apiConfig";
import type { Vehicle } from "@/types/domain";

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

    useEffect(() => {
        const controller = new AbortController();
        fetchVehicles(controller.signal);

        return () => {
            controller.abort();
        };
    }, [fetchVehicles]);

    return { vehicles, loading, error, refetch: fetchVehicles };
}