from .__init__ import db
from datetime import datetime, timezone
from app.models.intervention import Intervention
from app.models.vehicule import Vehicule

class InterventionVehicule(db.Model):
    __tablename__ = 'intervention_vehicule'
    
    # Clés primaires composées (PK+FK)
    intervention_id = db.Column(db.Integer, db.ForeignKey(Intervention.intervention_id), primary_key=True)
    vehicule_id = db.Column(db.Integer, db.ForeignKey(Vehicule.vehicule_id), primary_key=True)

    intervention = db.relationship(Intervention, backref=db.backref('vehicules_lies', lazy=True))
    vehicule = db.relationship(Vehicule, backref=db.backref('interventions_liees', lazy=True))

    role_intervention = db.Column(db.String(50))
    date_depart = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    date_arrivee = db.Column(db.DateTime, nullable=True)

    def to_dict(self):
        data = {
            'intervention_id': self.intervention_id,
            'vehicule_id': self.vehicule_id,
            'role_intervention': self.role_intervention,
            'date_depart': self.date_depart.isoformat() if self.date_depart else None,
            'date_arrivee': self.date_arrivee.isoformat() if self.date_arrivee else None,
        }
        return data