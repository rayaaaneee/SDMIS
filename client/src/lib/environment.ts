/**
 * Centralized environment configuration
 * All VITE_* variables from .env
 */

export const getKeycloakUrl = (): string => {
    return import.meta.env.VITE_KC_BASE_URL || "http://localhost:8080/auth";
};

export const getKeycloakRealm = (): string => {
    return import.meta.env.VITE_KC_REALM || "sdmis-realm";
};

export const getClientId = (): string => {
    return import.meta.env.VITE_KC_FRONT_CLIENT || "sdmis-frontend";
};

export const getApiBaseUrl = (): string => {
    return import.meta.env.VITE_API_BASE_URL || "http://localhost:8081";
};

export const getWebSocketUrl = (): string => {
    const apiUrl = getApiBaseUrl();
    return apiUrl.replace("http://", "ws://").replace("https://", "wss://") + "/ws";
};

export const ADMIN_ROLE = import.meta.env.VITE_ADMIN_ROLE || "FRONT_ADMIN";

// Export all as constants
export const ENV_CONFIG = {
    keycloak: {
        url: getKeycloakUrl(),
        realm: getKeycloakRealm(),
        clientId: getClientId(),
    },
    api: {
        baseUrl: getApiBaseUrl(),
        wsUrl: getWebSocketUrl(),
    },
    security: {
        adminRole: ADMIN_ROLE,
    },
} as const;
