from .__init__ import db
from datetime import datetime, timezone
from app.models.incident import Incident

class Intervention(db.Model):
    __tablename__ = 'intervention'
    
    intervention_id = db.Column(db.Integer, primary_key=True)
    
    # Clé étrangère vers Incident
    incident_id = db.Column(db.Integer, db.ForeignKey(Incident.incident_id), nullable=False)
    incident = db.relationship(Incident, backref=db.backref('interventions', lazy=True))

    heure_debut = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    heure_fin = db.Column(db.DateTime)
    statut = db.Column(db.String(50), nullable=False)
    decision_auto = db.Column(db.Boolean)
    
    def to_dict(self):
        data = {
            'intervention_id': self.intervention_id,
            'incident_id': self.incident_id,
            'heure_debut': self.heure_debut.isoformat() if self.heure_debut else None,
            'heure_fin': self.heure_fin.isoformat() if self.heure_fin else None,
            'statut': self.statut,
            'decision_auto': self.decision_auto,
        }
        return data