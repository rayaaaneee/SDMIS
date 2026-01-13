/**
 * Environment configuration for SDMIS frontend (Vite)
 * 
 * REQUIRED env vars (will throw in prod if missing):
 * - VITE_KC_BASE_URL      : Keycloak base URL (e.g., https://domain/keycloak)
 * - VITE_KC_REALM         : Keycloak realm name
 * - VITE_KC_FRONT_CLIENT  : Keycloak client ID for frontend
 * - VITE_ADMIN_ROLE       : Admin role name (e.g., FRONT_ADMIN)
 * 
 * OPTIONAL env vars:
 * - VITE_API_BASE_URL     : API base URL. If empty, uses relative paths (same host)
 *                           Convention: should NOT include /api suffix
 *                           Example: https://domain (NOT https://domain/api)
 * 
 * NOTE: Google Maps API key is now served from backend (/api/config/maps-key)
 * for security. See useGoogleMapsConfig hook instead of frontend environment vars.
 */

const isDev = import.meta.env.DEV;

/**
 * Require a string env var. Throws in prod if missing, logs warning in dev.
 */
const requireString = (value: unknown, name: string, devFallback?: string): string => {
    if (typeof value === "string" && value.trim()) {
        return value.trim();
    }

    if (isDev && devFallback !== undefined) {
        console.warn(`[ENV] Missing ${name}, using dev fallback: ${devFallback}`);
        return devFallback;
    }

    const errorMsg = `Missing env var: ${name} (production build)`;
    console.error(`[ENV] ${errorMsg}`);
    throw new Error(errorMsg);
};

/**
 * Optional string env var with default value.
 */
const optionalString = (value: unknown, defaultValue: string = ""): string => {
    if (typeof value === "string" && value.trim()) {
        return value.trim();
    }
    return defaultValue;
};

// =============================================================================
// Keycloak Configuration (REQUIRED)
// =============================================================================
export const KC_BASE_URL = requireString(
    import.meta.env.VITE_KC_BASE_URL,
    "VITE_KC_BASE_URL",
    "http://localhost:8080"
);
export const KC_REALM = requireString(
    import.meta.env.VITE_KC_REALM,
    "VITE_KC_REALM",
    "sdmis"
);
export const KC_CLIENT_ID = requireString(
    import.meta.env.VITE_KC_FRONT_CLIENT,
    "VITE_KC_FRONT_CLIENT",
    "sdmis-frontend"
);

// =============================================================================
// API Configuration
// Convention: API_BASE_URL is the domain only (e.g., https://domain)
// All API calls go through /api/* prefix (handled by getApiUrl)
// =============================================================================
export const API_BASE_URL = optionalString(import.meta.env.VITE_API_BASE_URL, "");

// =============================================================================
// Security Configuration (REQUIRED)
// =============================================================================
export const ADMIN_ROLE = requireString(
    import.meta.env.VITE_ADMIN_ROLE,
    "VITE_ADMIN_ROLE",
    "FRONT_ADMIN"
);

// =============================================================================
// Google Maps Configuration (OPTIONAL)
// =============================================================================
// NOTE: Google Maps API key is now fetched from backend (/api/config/maps-key)
// instead of being embedded in frontend code for security reasons.
// The backend serves the key only to authenticated/trusted requests.
// =============================================================================

// =============================================================================
// Auth Redirect Configuration
// - Front route to use when redirecting unauthenticated users
// - Default: "/signin" (avoid using "/auth/*" which may be proxied to Keycloak)
// =============================================================================
export const AUTH_REDIRECT_URL = optionalString(import.meta.env.VITE_AUTH_REDIRECT_URL, "/signin");

// =============================================================================
// Post-logout redirect
// - Where Keycloak should send the browser after logout
// - Default: "/" (home page), users will be redirected to /signin by app.tsx if not authenticated
// =============================================================================
export const POST_LOGOUT_REDIRECT_URL = optionalString(import.meta.env.VITE_POST_LOGOUT_REDIRECT_URI, "/");

// Helper: make an absolute URL from a path
export const toAbsoluteUrl = (pathOrUrl: string): string => {
    if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
    const path = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
    if (typeof window !== "undefined" && window.location?.origin) {
        return `${window.location.origin}${path}`;
    }
    return path;
};

// =============================================================================
// WebSocket URL Builder
// =============================================================================
export const getWebSocketUrl = (): string => {
    if (API_BASE_URL) {
        // Convert http(s) to ws(s) and append /ws
        const wsBase = API_BASE_URL
            .replace(/^http:\/\//, "ws://")
            .replace(/^https:\/\//, "wss://")
            .replace(/\/$/, ""); // Remove trailing slash
        return `${wsBase}/api/ws`;
    }

    // Same host: use window.location
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    return `${protocol}//${window.location.host}/api/ws`;
};

// =============================================================================
// Legacy exports for compatibility
// =============================================================================
export const WS_URL = getWebSocketUrl();

export const getClientId = (): string => KC_CLIENT_ID;

// ENV_CONFIG for backwards compatibility
export const ENV_CONFIG = {
    keycloak: {
        url: KC_BASE_URL,
        realm: KC_REALM,
        clientId: KC_CLIENT_ID,
    },
    api: {
        baseUrl: API_BASE_URL,
        wsUrl: WS_URL,
    },
    security: {
        adminRole: ADMIN_ROLE,
    },
} as const;
