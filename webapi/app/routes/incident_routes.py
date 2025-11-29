from flask import Blueprint, jsonify, request
from app.models import db
from app.models.incident import Incident
from datetime import datetime

incident_bp = Blueprint('incident_bp', __name__)

@incident_bp.route('/', methods=['GET'])
def get_incidents():
    incidents = Incident.query.all()
    return jsonify([inc.to_dict() for inc in incidents]), 200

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
            timestamp_creation=datetime.utcnow()
        )
        db.session.add(new_incident)
        db.session.commit()
        return jsonify(new_incident.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500