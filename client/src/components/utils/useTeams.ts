import { useCallback, useEffect, useState } from "react";
import { getWithAuth } from "@/lib/fetchWithAuth";
import { getApiUrl } from "@/lib/apiConfig";

export type TeamMember = {
    id?: number;
    type?: string;
    disponibilite?: boolean;
    statut?: string;
};

export function useTeams() {
    const [teams, setTeams] = useState<TeamMember[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchTeams = useCallback(async (signal?: AbortSignal) => {
        setLoading(true);
        setError(null);

        try {
            const url = getApiUrl("/api/vehicules/disponibles");
            console.debug("[Teams] fetching from:", url);

            const data = await getWithAuth<TeamMember[]>(url);

            if (signal?.aborted) return;

            setTeams(data);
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
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        fetchTeams(controller.signal);

        return () => {
            controller.abort();
        };
    }, [fetchTeams]);

    return { teams, loading, error, refetch: fetchTeams };
}
