from flask import Blueprint, jsonify, request
from app.models import db
from app.models.intervention import Intervention
from app.models.incident import Incident
from app.models.vehicule import Vehicule
from app.models.intervention_vehicule import InterventionVehicule
from datetime import datetime, timezone

intervention_bp = Blueprint('intervention_bp', __name__)

@intervention_bp.route('/', methods=['GET'])
def get_interventions():
    interventions = Intervention.query.all()
    return jsonify([interv.to_dict() for interv in interventions]), 200

@intervention_bp.route('/', methods=['POST'])
def create_intervention():
    """
    Créer une intervention = Déclencher des secours sur un incident.
    JSON attendu : { "incident_id": 1, "vehicule_ids": [12, 45] }
    """
    data = request.get_json()
    incident_id = data.get('incident_id')
    vehicule_ids = data.get('vehicule_ids', [])

    try:
        # 1. Vérifier l'incident
        incident = Incident.query.get(incident_id)
        if not incident:
            return jsonify({"error": "Incident introuvable"}), 404

        # 2. Créer l'objet Intervention
        nouvelle_interv = Intervention(
            incident_id=incident_id,
            heure_debut=datetime.now(timezone.utc),
            statut='EN_COURS',
            decision_auto=data.get('decision_auto', False)
        )
        db.session.add(nouvelle_interv)
        db.session.flush() # Pour avoir l'ID

        # 3. Assigner les véhicules et changer leur statut
        assigned_vehicles = []
        for v_id in vehicule_ids:
            vehicule = Vehicule.query.get(v_id)
            if vehicule and vehicule.disponibilite:
                # Créer le lien
                lien = InterventionVehicule(
                    intervention_id=nouvelle_interv.intervention_id,
                    vehicule_id=v_id,
                    role_intervention="RENFORT", # Par défaut
                    date_depart=datetime.now(timezone.utc)
                )
                db.session.add(lien)
                
                # Mettre à jour le véhicule (Indisponible + En route)
                vehicule.disponibilite = False
                vehicule.statut = 'EN_ROUTE_INTERVENTION'
                assigned_vehicles.append(v_id)

        # 4. Mettre à jour l'incident
        incident.statut = 'EN_COURS'

        db.session.commit()
        
        return jsonify({
            "message": "Intervention créée",
            "intervention_id": nouvelle_interv.intervention_id,
            "vehicules_assignes": assigned_vehicles
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@intervention_bp.route('/<int:id>/cloturer', methods=['PUT'])
def cloturer_intervention(id):
    """
    Clôturer une intervention = Libérer les véhicules et fermer l'incident.
    """
    intervention = Intervention.query.get_or_404(id)
    
    try:
        # 1. Fermer l'intervention
        intervention.statut = 'TERMINEE'
        intervention.heure_fin = datetime.now(timezone.utc)
        
        # 2. Fermer l'incident associé
        incident = Incident.query.get(intervention.incident_id)
        incident.statut = 'TERMINE'
        
        # 3. Libérer TOUS les véhicules associés
        liens = InterventionVehicule.query.filter_by(intervention_id=id).all()
        for lien in liens:
            vehicule = Vehicule.query.get(lien.vehicule_id)
            vehicule.disponibilite = True
            vehicule.statut = 'CASERNE' # Retour caserne par défaut
            
        db.session.commit()
        return jsonify({"message": "Intervention clôturée et ressources libérées"}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": str(e)}), 500