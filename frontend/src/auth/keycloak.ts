// src/auth/keycloak.ts
import Keycloak from "keycloak-js";

const keycloak = new Keycloak({
    url: "http://localhost:8080",
    realm: "sdmis-realm",
    clientId: "sdmis-frontend",
});

let initPromise: Promise<boolean> | null = null;

export function initKeycloak() {
    if (!initPromise) {
        initPromise = keycloak.init({ onLoad: "check-sso" });
    }
    return initPromise;
}

export default keycloak;
