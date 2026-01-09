import { useCallback, useEffect, useState } from "react";
import { getWithAuth } from "@/lib/fetchWithAuth";
import { getApiUrl } from "@/lib/apiConfig";

export type TeamMember = {
    type: string | undefined;
    id?: number;
    licensePlate?: string;
    radioName?: string;
    availability?: boolean;
    status?: string;
};

export function useTeams(options?: { includeBusy?: boolean }) {
    const [teams, setTeams] = useState<TeamMember[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchTeams = useCallback(async (signal?: AbortSignal) => {
        setLoading(true);
        setError(null);

        try {
            const path = options?.includeBusy ? "/api/vehicles" : "/api/vehicles/disponibles";
            const url = getApiUrl(path);
            console.debug("[Teams] fetching from:", url);

            const data = await getWithAuth<TeamMember[]>(url);

            if (signal?.aborted) return;

            // Map backend nomRadio to frontend 'type' for display
            const mapped = (Array.isArray(data) ? data : []).map((v) => ({
                ...v,
                type: v.radioName ?? v.type,
            }));

            setTeams(mapped);
            console.debug("[Teams] loaded:", data.length);
        } catch (e) {
            if (signal?.aborted) return;

            const errorMsg = e instanceof Error ? e.message : "Erreur de chargement";
            setError(errorMsg);
            setTeams([]);
            console.error("[Teams] error:", errorMsg);
        } finally {
            setLoading(false);
        }
    }, [options?.includeBusy]);

    useEffect(() => {
        const controller = new AbortController();
        fetchTeams(controller.signal);

        return () => {
            controller.abort();
        };
    }, [fetchTeams]);

    return { teams, loading, error, refetch: fetchTeams };
}
