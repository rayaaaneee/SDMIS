from functools import wraps
from flask import request, current_app, g
import jwt
from jwt import PyJWKClient

_jwks_client = None

def get_jwks_client():
    global _jwks_client
    if _jwks_client is None:
        _jwks_client = PyJWKClient(current_app.config["KEYCLOAK_JWKS_URL"])
    return _jwks_client

def extract_bearer_token():
    header = request.headers.get("Authorization", "")
    if not header.startswith("Bearer "):
        return None
    return header.split(" ", 1)[1]

def decode_token(token):
    jwks_client = get_jwks_client()
    signing_key = jwks_client.get_signing_key_from_jwt(token)

    return jwt.decode(
        token,
        signing_key.key,
        algorithms=["RS256"],
        audience=current_app.config["KEYCLOAK_CLIENT_ID"],
        issuer=current_app.config["KEYCLOAK_ISSUER"]
    )

def requires_auth(f):
    @wraps(f)
    def wrapper(*args, **kwargs):
        token = extract_bearer_token()
        if not token:
            return {"error": "missing_token"}, 401

        try:
            payload = decode_token(token)
        except Exception as e:
            return {"error": "invalid_token", "details": str(e)}, 401

        g.user = payload
        return f(*args, **kwargs)
    return wrapper
