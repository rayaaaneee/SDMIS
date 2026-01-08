import { useEffect, useState } from "react";
import { getWithAuth } from "@/lib/fetchWithAuth";
import { getApiUrl } from "@/lib/apiConfig";
import keycloak from "@/auth/keycloak";

export type Caserne = {
    id: number;
    name: string;
    latitude: number;
    longitude: number;
};

export function useCasernes() {
    const [casernes, setCasernes] = useState<Caserne[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;

        (async () => {
            try {
                // ✅ évite de taper l'API avant que Keycloak ait vraiment fini
                if (!keycloak.authenticated) {
                    setLoading(false);
                    return;
                }

                const url = getApiUrl("/api/infrastructure/casernes");
                const data = await getWithAuth<Caserne[]>(url);

                if (cancelled) return;
                setCasernes(Array.isArray(data) ? data : []);
            } catch (e) {
                if (cancelled) return;
                console.error("[Casernes] error:", e);
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, []);

    return { casernes, loading };
}
