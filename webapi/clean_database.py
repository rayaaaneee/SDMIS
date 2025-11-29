from app.app import app
from app.models import db
from sqlalchemy import text

def clean_database():
    """
    Vide toutes les données des tables mais garde la structure (les colonnes).
    Remet les compteurs d'auto-incrémentation à 1.
    """
    with app.app_context():
        print("Démarrage du nettoyage des données...")

        # Liste de toutes tes tables
        tables_to_clean = [
            "intervention_vehicule",
            "vehicule_position",
            "historique_incident",
            "intervention",
            "incident",
            "vehicule",
            "utilisateur"
        ]

        try:
            # Construction de la requête SQL optimisée
            # TRUNCATE : Vide la table
            # RESTART IDENTITY : Remet les IDs à 1
            # CASCADE : Vide aussi les lignes liées dans les autres tables pour éviter les erreurs de clé étrangère
            table_list_str = ", ".join(tables_to_clean)
            sql_command = f"TRUNCATE TABLE {table_list_str} RESTART IDENTITY CASCADE;"
            
            db.session.execute(text(sql_command))
            db.session.commit()
            
            print("Succès ! Toutes les tables sont vides et prêtes.")
            
        except Exception as e:
            db.session.rollback()
            print(f"Erreur lors du nettoyage : {str(e)}")

if __name__ == '__main__':
    clean_database()