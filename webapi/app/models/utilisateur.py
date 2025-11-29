from .__init__ import db
from datetime import datetime, timezone
import uuid

class Utilisateur(db.Model):
    __tablename__ = 'utilisateur'
    
    # Doit correspondre au UUID de Keycloak (VARCHAR de 50 pour la portabilité)
    utilisateur_id = db.Column(db.String(50), primary_key=True)
    nom = db.Column(db.String(100))
    prenom = db.Column(db.String(100))
    role = db.Column(db.String(50))
    actif = db.Column(db.Boolean, default=True)
    date_creation = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    # Note : Le role est géré par Keycloak, mais peut être stocké ici pour l'audit local.
    def to_dict(self):
        data = {
            'utilisateur_id': self.utilisateur_id,
            'nom': self.nom,
            'prenom': self.prenom,
            'role': self.role,
            'actif': self.actif,
            'date_creation': self.date_creation.isoformat(),
        }
        return data