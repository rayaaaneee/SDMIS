import { useCallback, useEffect, useState } from "react";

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

    const fetchTeams = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch("http://localhost:8081/api/vehicules/disponibles");
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = await res.json();
            setTeams(data);
        } catch (e) {
            setError(e instanceof Error ? e.message : "Erreur de chargement");
            setTeams([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTeams();
    }, [fetchTeams]);

    return { teams, loading, error, refetch: fetchTeams };
}
