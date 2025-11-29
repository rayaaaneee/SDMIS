from .__init__ import db
from datetime import datetime, timezone
from app.models.vehicule import Vehicule

class VehiculePosition(db.Model):
    __tablename__ = 'vehicule_position'
    
    pos_id = db.Column(db.Integer, primary_key=True)
    
    # Clé étrangère vers Vehicule
    vehicule_id = db.Column(db.Integer, db.ForeignKey(Vehicule.vehicule_id), nullable=False)
    vehicule = db.relationship(Vehicule, backref=db.backref('positions', lazy=True))
    
    latitude = db.Column(db.Float, nullable=False)
    longitude = db.Column(db.Float, nullable=False)
    timestamp = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        data = {
            'pos_id': self.pos_id,
            'vehicule_id': self.vehicule_id,
            'latitude': self.latitude,
            'longitude': self.longitude,
            'timestamp': self.timestamp.isoformat(),
        }
        return data