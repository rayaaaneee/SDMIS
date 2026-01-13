import Keycloak from "keycloak-js";

/**
 * PROD-ONLY: no hardcoded defaults.
 * If a variable is missing, we throw so we never ship "localhost" by accident.
 */
const requireEnv = (value: unknown, name: string): string => {
    if (typeof value !== "string") throw new Error(`Missing env var: ${name}`);
    const v = value.trim();
    if (!v) throw new Error(`Empty env var: ${name}`);
    return v;
};

const KEYCLOAK_URL = requireEnv(import.meta.env.VITE_KC_BASE_URL, "VITE_KC_BASE_URL");
const KEYCLOAK_REALM = requireEnv(import.meta.env.VITE_KC_REALM, "VITE_KC_REALM");
const KEYCLOAK_CLIENT_ID = requireEnv(
    import.meta.env.VITE_KC_FRONT_CLIENT,
    "VITE_KC_FRONT_CLIENT"
);

const keycloak = new Keycloak({
    url: KEYCLOAK_URL,
    realm: KEYCLOAK_REALM,
    clientId: KEYCLOAK_CLIENT_ID,
});

let initPromise: Promise<boolean> | null = null;
let initialized = false;

export const initKeycloak = async (): Promise<boolean> => {
    if (!initPromise) {
        initPromise = keycloak
            .init({
                onLoad: "check-sso",
                pkceMethod: "S256",
                checkLoginIframe: false,
            })
            .then((authenticated) => {
                initialized = true;
                return authenticated;
            })
            .catch((err) => {
                initialized = true; // évite deadlocks côté UI
                initPromise = null; // permet de retenter
                throw err;
            });
    }
    return initPromise;
};

export const isKeycloakInitialized = (): boolean => initialized;

/**
 * Refresh token if needed.
 * Returns true if refreshed, false if not refreshed or not applicable.
 */
export const updateToken = async (minValidity: number = 30): Promise<boolean> => {
    try {
        if (!initialized) return false;
        if (!keycloak.authenticated || !keycloak.token) return false;
        return await keycloak.updateToken(minValidity);
    } catch (error) {
        console.error("Token refresh failed", error);
        return false;
    }
};

export default keycloak;
