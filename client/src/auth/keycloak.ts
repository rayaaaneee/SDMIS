// src/auth/keycloak.ts
import Keycloak from "keycloak-js";

const keycloak = new Keycloak({
    url: "http://localhost:8080",
    realm: "sdmis-realm",
    clientId: "sdmis-frontend",
});

let initPromise: boolean | null = null;

export const initKeycloak = async () => {
    if (!initPromise) {
        initPromise = await keycloak.init({ onLoad: "check-sso" });
    }
    return initPromise;
}

export default keycloak;
