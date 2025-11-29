from flask import Blueprint, jsonify, request
from app.models import db
from app.models.incident import Incident
from app.models.historique_incident import HistoriqueIncident
from datetime import datetime, timezone

incident_bp = Blueprint('incident_bp', __name__)

@incident_bp.route('/', methods=['GET'])
def get_incidents():
    incidents = Incident.query.all()
    return jsonify([inc.to_dict() for inc in incidents]), 200

@incident_bp.route('/<int:id>', methods=['GET'])
def get_incident(id):
    incident = Incident.query.get_or_404(id)
    return jsonify(incident.to_dict()), 200

@incident_bp.route('/', methods=['POST'])
def create_incident():
    data = request.get_json()
    try:
        new_incident = Incident(
            type=data.get('type'),
            latitude=data.get('latitude'),
            longitude=data.get('longitude'),
            gravite=data.get('gravite', 1),
            statut='SIGNALE',
            timestamp_creation=datetime.now(timezone.utc)
        )
        db.session.add(new_incident)
        db.session.flush()  # Pour obtenir l'ID avant le commit

        #Création de l'historique
        hist = HistoriqueIncident(
            incident_id=new_incident.incident_id,
            ancien_statut=None,
            nouveau_statut='SIGNALE',
            timestamp=datetime.now(timezone.utc)
        )
        db.session.add(hist)

        db.session.commit()
        return jsonify(new_incident.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500
    
@incident_bp.route('/<int:id>', methods=['PUT'])
def update_incident(id):
    data = request.get_json()
    incident = Incident.query.get_or_404(id)

    try:
        #Mise à jour des champs informatifs (Corrections)
        if 'type' in data:
            incident.type = data['type']
        if 'latitude' in data:
            incident.latitude = data['latitude']
        if 'longitude' in data:
            incident.longitude = data['longitude']
        if 'gravite' in data:
            incident.gravite = data['gravite']

        #Gestion Spéciale du Statut (Évolution)
        # On ne crée un historique QUE si le statut a vraiment changé
        nouveau_statut = data.get('statut')
        
        if nouveau_statut and nouveau_statut != incident.statut:
            # Création du log historique avant de changer le statut
            hist = HistoriqueIncident(
                incident_id=incident.incident_id,
                ancien_statut=incident.statut,
                nouveau_statut=nouveau_statut,
                timestamp=datetime.utcnow()
            )
            db.session.add(hist)
            
            # Application du nouveau statut
            incident.statut = nouveau_statut

        # 3. Validation
        db.session.commit()
        return jsonify(incident.to_dict()), 200

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500