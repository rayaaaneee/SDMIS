import { useEffect, useState } from "react";
import { API_BASE_URL } from "@/lib/environment";

interface MapsConfig {
    apiKey: string | null;
    enabled: boolean;
}

/**
 * Hook to fetch Google Maps configuration from backend
 * This prevents exposing the API key in frontend code
 */
export const useGoogleMapsConfig = () => {
    const [config, setConfig] = useState<MapsConfig>({
        apiKey: null,
        enabled: false,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        const fetchConfig = async () => {
            try {
                const baseUrl = API_BASE_URL || window.location.origin;
                const response = await fetch(`${baseUrl}/api/config/maps-key`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                    },
                });

                if (!response.ok) {
                    throw new Error(
                        `Failed to fetch maps config: ${response.status} ${response.statusText}`
                    );
                }

                const data = (await response.json()) as MapsConfig;
                setConfig(data);
            } catch (err) {
                const error = err instanceof Error ? err : new Error(String(err));
                console.error("Failed to fetch Google Maps config:", error);
                setError(error);
                // Gracefully degrade: maps disabled if fetch fails
                setConfig({ apiKey: null, enabled: false });
            } finally {
                setLoading(false);
            }
        };

        fetchConfig();
    }, []);

    return { ...config, loading, error };
};
