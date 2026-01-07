/**
 * Centralized API configuration
 * Reads from environment variables with fallback to localhost
 */
export const getApiBaseUrl = (): string => {
    // Try VITE_API_BASE_URL first, fallback to VITE_API_URL, then localhost
    return (
        import.meta.env.VITE_API_BASE_URL ||
        import.meta.env.VITE_API_URL ||
        "http://localhost:8081"
    );
};

export const API_BASE_URL = getApiBaseUrl();

export const getApiUrl = (path: string): string => {
    const base = API_BASE_URL.endsWith("/") ? API_BASE_URL.slice(0, -1) : API_BASE_URL;
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    return `${base}${cleanPath}`;
};
