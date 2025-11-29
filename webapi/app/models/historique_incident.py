from .__init__ import db
from datetime import datetime, timezone
from app.models.incident import Incident

class HistoriqueIncident(db.Model):
    __tablename__ = 'historique_incident'
    
    historique_id = db.Column(db.Integer, primary_key=True)
    
    # Clé étrangère vers Incident
    incident_id = db.Column(db.Integer, db.ForeignKey(Incident.incident_id), nullable=False)
    incident = db.relationship(Incident, backref=db.backref('historiques', lazy=True))

    ancien_statut = db.Column(db.String(50))
    nouveau_statut = db.Column(db.String(50))
    timestamp = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        data = {
            'historique_id': self.historique_id,
            'incident_id': self.incident_id,
            'ancien_statut': self.ancien_statut,
            'nouveau_statut': self.nouveau_statut,
            'timestamp': self.timestamp.isoformat(),
        }
        return data