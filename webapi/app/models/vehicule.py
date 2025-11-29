from .__init__ import db

class Vehicule(db.Model):
    __tablename__ = 'vehicule'
    
    vehicule_id = db.Column(db.Integer, primary_key=True)
    type = db.Column(db.String(50), nullable=False)
    disponibilite = db.Column(db.Boolean, default=True)
    statut = db.Column(db.String(50), nullable=False)

    def to_dict(self):
        data = {
            'vehicule_id': self.vehicule_id,
            'type': self.type,
            'disponibilite': self.disponibilite,
            'statut': self.statut,
        }
        return data
    