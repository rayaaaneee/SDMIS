/**
 * PROD-ONLY env configuration (Vite)
 * No hardcoded defaults. Missing env var => throws at runtime.
 *
 * Required:
 * - VITE_KC_BASE_URL
 * - VITE_KC_REALM
 * - VITE_KC_FRONT_CLIENT
 * Optional:
 * - VITE_API_BASE_URL (defaults to empty string to use same host)
 * - VITE_ADMIN_ROLE (defaults to "FRONT_ADMIN")
 */

const requireString = (value: unknown, name: string): string => {
    if (typeof value !== "string") {
        throw new Error(`Missing env var: ${name}`);
    }
    const v = value.trim();
    if (!v) {
        throw new Error(`Empty env var: ${name}`);
    }
    return v;
};

const optionalString = (value: unknown, defaultValue: string = ""): string => {
    if (typeof value === "string") {
        const v = value.trim();
        return v || defaultValue;
    }
    return defaultValue;
};

export const ENV_CONFIG = {
    keycloak: {
        url: requireString(import.meta.env.VITE_KC_BASE_URL, "VITE_KC_BASE_URL"),
        realm: requireString(import.meta.env.VITE_KC_REALM, "VITE_KC_REALM"),
        clientId: requireString(import.meta.env.VITE_KC_FRONT_CLIENT, "VITE_KC_FRONT_CLIENT"),
    },
    api: {
        baseUrl: optionalString(import.meta.env.VITE_API_BASE_URL, ""),
        wsUrl: (() => {
            const apiUrl = optionalString(import.meta.env.VITE_API_BASE_URL, "");
            if (!apiUrl) {
                // Default: same host with /api/ws
                const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
                return `${protocol}//${window.location.host}/api/ws`;
            }
            return apiUrl
                .replace(/^http:\/\//, "ws://")
                .replace(/^https:\/\//, "wss://") + "/ws";
        })(),
    },
    security: {
        adminRole: requireString(import.meta.env.VITE_ADMIN_ROLE, "VITE_ADMIN_ROLE"),
    },
} as const;

export const KC_BASE_URL = ENV_CONFIG.keycloak.url;
export const KC_REALM = ENV_CONFIG.keycloak.realm;
export const KC_CLIENT_ID = ENV_CONFIG.keycloak.clientId;

export const API_BASE_URL = ENV_CONFIG.api.baseUrl;
export const WS_URL = ENV_CONFIG.api.wsUrl;

export const ADMIN_ROLE = ENV_CONFIG.security.adminRole;

export const getApiUrl = (path: string): string => {
    const base = API_BASE_URL.endsWith("/") ? API_BASE_URL.slice(0, -1) : API_BASE_URL;
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    return `${base}${cleanPath}`;
};

export const getClientId = (): string => KC_CLIENT_ID;

export const getWebSocketUrl = (): string => WS_URL;
