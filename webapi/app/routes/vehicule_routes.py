from flask import Blueprint, jsonify, request
from app.models import db
from app.models.vehicule import Vehicule
from app.models.vehicule_position import VehiculePosition
from datetime import datetime, timezone

vehicule_bp = Blueprint('vehicule_bp', __name__)

@vehicule_bp.route('/', methods=['GET'])
def get_all_vehicules():
    vehicules = Vehicule.query.all()
    return jsonify([veh.to_dict() for veh in vehicules]), 200

@vehicule_bp.route('/disponibles', methods=['GET'])
def get_vehicules_disponibles():
    """Pour le QG : Quels véhicules puis-je engager ?"""
    vehs = Vehicule.query.filter_by(disponibilite=True).all()
    return jsonify([v.to_dict() for v in vehs]), 200

@vehicule_bp.route('/<int:id>/position', methods=['POST'])
def update_position(id):
    """
    Route IoT : Le véhicule envoie sa position GPS
    Mise à jour de la table de position
    """
    data = request.get_json()
    vehicule = Vehicule.query.get_or_404(id)

    try:
        new_position = VehiculePosition(
            vehicule_id=vehicule.vehicule_id,
            latitude=data.get('latitude'),
            longitude=data.get('longitude'),
            timestamp=datetime.now(timezone.utc)
        )
        db.session.add(new_position)
        db.session.commit()
        return jsonify(new_position.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500
    
@vehicule_bp.route('/<int:id>/etat', methods=['PUT'])
def update_etat_vehicule(id):
    """
    Change l'état opérationnel (ex: CASERNE -> EN_TRANSIT).
    """
    data = request.get_json()
    vehicule = Vehicule.query.get_or_404(id)
    
    try:
        if 'statut' in data:
            vehicule.statut = data['statut']
        if 'disponibilite' in data:
            vehicule.disponibilite = data['disponibilite']
            
        db.session.commit()
        return jsonify(vehicule.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 400