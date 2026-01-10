import requests
import os
import sys
from dotenv import load_dotenv

# Charger les variables d'environnement
load_dotenv()

# === CONFIGURATION ===
# Use 127.0.0.1 instead of localhost to avoid IPv6 issues on Windows
KEYCLOAK_URL = "http://127.0.0.1:8080"
API_URL = "http://127.0.0.1:8081/api"
REALM = "sdmis-realm"
CLIENT_ID = "sdmis-iot"
CLIENT_SECRET = os.getenv("CLIENT_SECRET")

def step_1_authenticate():
    print(f"\n🔹 ÉTAPE 1 : Authentification Keycloak ({CLIENT_ID})")
    
    # CORRECTION : Ajout de /auth dans l'URL
    token_url = f"{KEYCLOAK_URL}/auth/realms/{REALM}/protocol/openid-connect/token"
    print(f"   URL : {token_url}")
    print(f"   Grant Type: client_credentials")
    print(f"   Client ID: {CLIENT_ID}")
    print(f"   Client Secret: {'✅ Défini' if CLIENT_SECRET else '❌ Manquant'}")
    
    if not CLIENT_SECRET:
        print("❌ ERREUR CRITIQUE : CLIENT_SECRET introuvable dans le fichier .env")
        print("   Ajoutez CLIENT_SECRET=votre-secret dans le fichier .env")
        return None

    payload = {
        "grant_type": "client_credentials",
        "client_id": CLIENT_ID,
        "client_secret": CLIENT_SECRET
    }

    try:
        r = requests.post(token_url, data=payload, timeout=5)
        
        if r.status_code == 200:
            token = r.json().get("access_token")
            print(f"✅ SUCCÈS : Token récupéré !")
            print(f"   Token (début) : {token[:20]}...")
            return token
        else:
            print(f"❌ ÉCHEC ({r.status_code}) : {r.text}")
            print("\n💡 SOLUTIONS POSSIBLES:")
            if r.status_code == 401:
                print("   1. Vérifiez que le client 'sdmis-iot' existe dans Keycloak")
                print("   2. Vérifiez que SERVICE ACCOUNTS est activé pour ce client")
                print("   3. Vérifiez le CLIENT_SECRET dans votre .env")
                print("   4. Recréez le Keycloak: docker-compose down keycloak && docker-compose up -d keycloak")
            return None
    except Exception as e:
        print(f"❌ ERREUR CONNEXION : {e}")
        return None

def step_2_test_api(token):
    print(f"\n🔹 ÉTAPE 2 : Test API (Lister les véhicules)")
    print(f"   URL : {API_URL}/vehicles")
    
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }

    try:
        # On tente de lister les véhicules (GET /vehicules est protégé)
        r = requests.get(f"{API_URL}/vehicles", headers=headers, timeout=5)
        
        if r.status_code == 200:
            data = r.json()
            count = len(data) if isinstance(data, list) else 0
            print(f"✅ SUCCÈS : API accessible !")
            print(f"   Réponse : {count} véhicules trouvés.")
        else:
            print(f"❌ ÉCHEC API ({r.status_code}) : {r.text}")

    except Exception as e:
        print(f"❌ ERREUR CONNEXION API : {e}")

if __name__ == "__main__":
    print("🛠️  TEST DE DIAGNOSTIC SDMIS (CORRIGÉ /auth) 🛠️")
    print("-" * 40)
    
    token = step_1_authenticate()
    
    if token:
        step_2_test_api(token)
    else:
        print("\n⛔ Arrêt du test : Impossible d'obtenir le token.")