import random
from datetime import datetime, timedelta, timezone
from app.app import app
from app.models import db
from app.models.incident import Incident
from app.models.vehicule import Vehicule
from app.models.utilisateur import Utilisateur
from app.models.intervention import Intervention
from app.models.historique_incident import HistoriqueIncident
from app.models.vehicule_position import VehiculePosition
from app.models.intervention_vehicule import InterventionVehicule

# Configuration Lyon
LYON_LAT, LYON_LON = 45.7640, 4.8357

def seed():
    print("🌱 Initialisation de la base de données...")
    with app.app_context():
        # On force la compilation des mappers
        db.configure_mappers()
        db.create_all()
    
    with app.app_context():
        #Création des Véhicules
        types = ['VSAV', 'FPT', 'EPA', 'VSR', 'VL']
        vehicules = []
        
        print("🚒 Création de la flotte...")
        for i in range(15):
            v = Vehicule(
                type=random.choice(types),
                disponibilite=True,
                statut='CASERNE'
            )
            db.session.add(v)
            vehicules.append(v)
        
        db.session.commit() # On commit pour avoir les IDs

        #Création des positions initiales (Caserne)
        print("📍 Positionnement des véhicules...")
        for v in vehicules:
            # Position aléatoire autour de Lyon
            pos = VehiculePosition(
                vehicule_id=v.vehicule_id,
                latitude=LYON_LAT + random.uniform(-0.05, 0.05),
                longitude=LYON_LON + random.uniform(-0.05, 0.05),
                timestamp=datetime.now(timezone.utc)
            )
            db.session.add(pos)

        #Création d'Incidents
        incidents_types = ['Incendie', 'Malaise', 'AVP', 'Fuite Gaz']
        print("🔥 Création des incidents...")
        for i in range(10):
            inc = Incident(
                type=random.choice(incidents_types),
                latitude=LYON_LAT + random.uniform(-0.04, 0.04),
                longitude=LYON_LON + random.uniform(-0.04, 0.04),
                gravite=random.randint(1, 5),
                statut=random.choice(['SIGNALE', 'EN_COURS', 'TERMINE']),
                timestamp_creation=datetime.now(timezone.utc) - timedelta(minutes=random.randint(10, 120))
            )
            db.session.add(inc)

        db.session.commit()
        print("✅ Base de données peuplée avec succès !")

if __name__ == "__main__":
    seed()