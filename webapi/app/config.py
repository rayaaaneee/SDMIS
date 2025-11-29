import os

class Config:
    KEYCLOAK_AUTH_SERVER_URL = os.getenv("KEYCLOAK_AUTH_SERVER_URL", "http://localhost:8080")
    KEYCLOAK_REALM = os.getenv("KEYCLOAK_REALM", "sdmis")
    KEYCLOAK_CLIENT_ID = os.getenv("KEYCLOAK_CLIENT_ID", "sdmis-frontend")

    KEYCLOAK_ISSUER = f"{KEYCLOAK_AUTH_SERVER_URL}/realms/{KEYCLOAK_REALM}"
    KEYCLOAK_JWKS_URL = f"{KEYCLOAK_ISSUER}/protocol/openid-connect/certs"

    # L'URL de connexion utilise les identifiants de bdd/docker-compose.yml
    db_host = os.environ.get('DB_HOST', 'localhost')
    SQLALCHEMY_DATABASE_URI = (
        f"postgresql://sdm_is_user:sdm_is_pass@{db_host}:5432/sdm_is_db"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False