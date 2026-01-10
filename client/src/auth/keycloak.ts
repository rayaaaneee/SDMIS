import Keycloak from "keycloak-js";
import { getKeycloakUrl, getKeycloakRealm, getClientId } from "@/lib/environment";

const keycloak = new Keycloak({
    url: getKeycloakUrl(),
    realm: getKeycloakRealm(),
    clientId: getClientId(),
});

let initPromise: Promise<boolean> | null = null;
let initialized = false;

export const initKeycloak = async (): Promise<boolean> => {
    if (!initPromise) {
        initPromise = keycloak
            .init({
                onLoad: "login-required", //"login-required" possible pour forcer login
                pkceMethod: "S256",
                checkLoginIframe: false,
            })
            .then((authenticated) => {
                initialized = true;
                return authenticated;
            })
            .catch((err) => {
                initialized = true;     // évite deadlocks côté UI
                initPromise = null;     // optionnel: permet retenter si tu veux
                throw err;
            });
    }
    return initPromise;
};

export const isKeycloakInitialized = () => initialized;

// Update token before it expires (SAFE)
export const updateToken = async (minValidity: number = 30) => {
    try {
        // si pas initialisé ou pas authentifié, ne tente pas
        if (!initialized) return false;
        if (!keycloak.authenticated || !keycloak.token) return false;

        return await keycloak.updateToken(minValidity);
    } catch (error) {
        console.error("Token refresh failed", error);
        return false;
    }
};

export default keycloak;