from flask import Blueprint, jsonify, g
from sqlalchemy import text
from app.models import db
from app.auth import requires_auth  # décorateur Keycloak existant

# On utilise un préfixe vide ou '/api' pour ces routes globales
system_bp = Blueprint('system_bp', __name__)

# ---------------------------------------------------------
# 1. ROUTE HEALTHCHECK (pour Docker)
# ---------------------------------------------------------
@system_bp.route('/health', methods=['GET'])
def health_check():
    """
    Vérifie que l'API tourne ET que la connexion BDD est active.
    Utilisé par le Docker Healthcheck.
    """
    try:
        # Test simple : on demande à la BDD de calculer 1+1
        db.session.execute(text('SELECT 1'))
        return jsonify({
            "status": "healthy",
            "database": "connected",
            "service": "SDMIS-API"
        }), 200
    except Exception as e:
        return jsonify({
            "status": "unhealthy",
            "database": "disconnected",
            "error": str(e)
        }), 503

# ---------------------------------------------------------
# 2. ROUTE USER INFO (Pour le Frontend)
# ---------------------------------------------------------
@system_bp.route('/me', methods=['GET'])
@requires_auth # On protège cette route : il faut un token Keycloak
def get_current_user_info():
    """
    Renvoie les infos de l'utilisateur connecté (décodées du Token).
    Permet au Frontend d'afficher "Bonjour Jean".
    """
    # g.user est rempli par ton décorateur @requires_auth dans auth.py
    user = g.user 
    return jsonify({
        "username": user.get("preferred_username"),
        "full_name": user.get("name"),
        "email": user.get("email"),
        "roles": user.get("realm_access", {}).get("roles", []),
        "id": user.get("sub") # L'ID unique Keycloak
    }), 200

# ---------------------------------------------------------
# 3. ROUTE INFO (Optionnelle)
# ---------------------------------------------------------
@system_bp.route('/', methods=['GET'])
def index():
    """Page d'accueil simple pour dire que l'API existe."""
    return jsonify({
        "message": "Bienvenue sur l'API SDMIS",
        "docs": "/api/docs (à implémenter)",
        "version": "1.0.0"
    }), 200