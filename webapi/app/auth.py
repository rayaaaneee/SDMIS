from functools import wraps
from flask import request, current_app, g
import jwt
from jwt import PyJWKClient

_jwks_client = None

def get_jwks_client():
    global _jwks_client
    if _jwks_client is None:
        jwks_url = current_app.config["KEYCLOAK_JWKS_URL"]
        print("JWKS URL =", jwks_url)  # debug
        _jwks_client = PyJWKClient(jwks_url)
    return _jwks_client

def extract_bearer_token():
    auth_header = request.headers.get("Authorization", "")
    print("Authorization header reçu:", auth_header)  # debug
    if not auth_header.startswith("Bearer "):
        return None
    return auth_header.split(" ", 1)[1].strip()

def decode_token(token: str):
    jwks_client = get_jwks_client()
    signing_key = jwks_client.get_signing_key_from_jwt(token)

    data = jwt.decode(
        token,
        signing_key.key,
        algorithms=["RS256"],
        issuer=current_app.config["KEYCLOAK_ISSUER"],
        options={"verify_aud": False},  # IMPORTANT pour ton token actuel
    )
    print("Token décodé OK pour user:", data.get("preferred_username"))  # debug
    return data

def requires_auth(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        token = extract_bearer_token()
        if not token:
            return {"error": "missing_token"}, 401

        try:
            payload = decode_token(token)
        except Exception as e:
            print("Erreur de validation token:", e)  # debug
            return {"error": "invalid_token", "details": str(e)}, 401

        g.user = payload
        return f(*args, **kwargs)
    return wrapper
