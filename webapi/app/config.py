import os

class Config:
    KEYCLOAK_AUTH_SERVER_URL = os.getenv("KEYCLOAK_AUTH_SERVER_URL", "http://localhost:8080")
    KEYCLOAK_REALM = os.getenv("KEYCLOAK_REALM", "sdmis")
    KEYCLOAK_CLIENT_ID = os.getenv("KEYCLOAK_CLIENT_ID", "sdmis-frontend")

    @property
    def KEYCLOAK_ISSUER(self):
        return f"{self.KEYCLOAK_AUTH_SERVER_URL}/realms/{self.KEYCLOAK_REALM}"

    @property
    def KEYCLOAK_JWKS_URL(self):
        return f"{self.KEYCLOAK_ISSUER}/protocol/openid-connect/certs"
