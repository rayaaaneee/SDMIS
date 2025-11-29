# 1. On importe l'application (pour la config) et le modèle
from app.app import app
from app.models.intervention import Intervention
from app.models.incident import Incident
from app.models.historique_incident import HistoriqueIncident
from app.models.vehicule import Vehicule
from app.models.utilisateur import Utilisateur
from app.models.intervention_vehicule import InterventionVehicule
from app.models.vehicule_position import VehiculePosition
from app.models import db
import traceback

def test_connection_and_serialization():
    print("--- DEBUT DU TEST BDD ---")

    # 2. On active le contexte de l'application
    # (Cela permet à SQLAlchemy d'acceder à la config DB sans lancer le serveur web)
    with app.app_context():

        if not db.engine:
            db.init_app(app)

        try:
            # A. Test de connexion et recuperation (SELECT *)
            print("Tentative de lecture dans la base...")
            incidents = Incident.query.all()
            print(f"Succes ! {len(incidents)} incidents trouves.")

            # B. Test de la boucle et de to_dict()
            print("\n--- TEST DE to_dict() ---")
            for inc in incidents:
                # On convertit l'objet SQLAlchemy en Dictionnaire Python
                data = inc.to_dict()
                print(f"ID: {data['incident_id']} | Type: {data['type']} | Statut: {data['statut']}")
                # Si ça crash ici, c'est que ta methode to_dict() dans models/incident.py est mal faite
            
            print("\n--- TEST TERMINE AVEC SUCCES ---")

        except Exception as e:
            print(f"❌ ERREUR : {e}")
            print("Verifie que ton docker tourne et que tes identifiants dans config.py sont bons.")
            traceback.print_exc()

if __name__ == "__main__":
    test_connection_and_serialization()