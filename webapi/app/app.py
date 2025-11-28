from flask import Flask, g
from config import Config
from auth import requires_auth

app = Flask(__name__)
app.config.from_object(Config)

@app.get("/me")
@requires_auth
def me():
    user = g.user
    return {
        "username": user.get("preferred_username"),
        "roles": user.get("realm_access", {}).get("roles", []),
        "sub": user.get("sub"),
        "email": user.get("email")
    }

@app.get("/health")
def health():
    return {"status": "ok"}

if __name__ == "__main__":
    app.run(debug=True)
