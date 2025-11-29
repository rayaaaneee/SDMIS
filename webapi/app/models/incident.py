#from .__init__ import db
from . import db
from datetime import datetime, timezone

class Incident(db.Model):
    __tablename__ = 'incident'
    
    incident_id = db.Column(db.Integer, primary_key=True)
    type = db.Column(db.String(100), nullable=False)
    latitude = db.Column(db.Float, nullable=False)
    longitude = db.Column(db.Float, nullable=False)
    gravite = db.Column(db.Integer)
    statut = db.Column(db.String(50), nullable=False)
    timestamp_creation = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    
    def to_dict(self):
        data = {
            'incident_id' : self.incident_id,
            'type' : self.type,
            'latitude' : self.latitude,
            'longitude' : self.longitude,
            'gravite' : self.gravite,
            'statut' : self.statut,
            'timestamp_creation' : self.timestamp_creation.isoformat(),
        }
        return data
    
