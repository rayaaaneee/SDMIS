// src/auth/keycloak.ts
import Keycloak from "keycloak-js";

const keycloak = new Keycloak({
    url: "http://localhost:8080",
    realm: "sdmis-realm",
    clientId: "sdmis-frontend",
});

let initPromise: Promise<boolean> | null = null;

export const initKeycloak = async () => {
    if (!initPromise) {
        initPromise = keycloak.init({
            onLoad: "check-sso",
            pkceMethod: "S256",
            checkLoginIframe: false,
        });
    }
    return initPromise;
}

// Update token before it expires
export const updateToken = async (minValidity: number = 30) => {
    try {
        const refreshed = await keycloak.updateToken(minValidity);
        return refreshed;
    } catch (error) {
        console.error("Token refresh failed", error);
        return false;
    }
}

export default keycloak;
