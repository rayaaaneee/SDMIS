import serial
import time
import sys
import re
import requests
import json
import pika
import os
from datetime import datetime
from dotenv import load_dotenv

# Charger les variables d'environnement
load_dotenv()

# === CONFIGURATION ===
SERIAL_PORT = "COM4"  # Vérifiez votre port
BAUD_RATE = 115200
API_BASE_URL = "http://localhost:8081/api"
KEYCLOAK_URL = "http://localhost:8080"
REALM = "sdmis-realm"

# Identifiants Client
CLIENT_ID = "sdmis-iot"
CLIENT_SECRET = os.getenv("KEYCLOAK_CLIENT_SECRET")

# Configuration RabbitMQ
RABBIT_HOST = "localhost"
RABBIT_PORT = 5672
RABBIT_USER = "admin"
RABBIT_PASS = "admin"
RABBIT_QUEUE = "incidents.in"

# === ETAT GLOBAL ===
vehicle_positions = {}
current_token = None
token_expiry = 0

# === DICTIONNAIRES ===
STATUS_MAPPING = {
    "0": {"statut": "CASERNE", "disponibilite": True},
    "1": {"statut": "EN_MISSION", "disponibilite": False},
    "2": {"statut": "EN_MISSION", "disponibilite": False},
    "3": {"statut": "CASERNE", "disponibilite": True}
}

RESOURCE_NAMES = {
    "0": "EAU", "1": "MEDICAMENTS", "2": "MATERIEL",
    "10": "RENFORT_CYNOPHILE", "11": "RENFORT_PLONGEE", 
    "12": "RENFORT_GRIMP", "13": "RENFORT_NRBC", "14": "RENFORT_INCENDIE"
}

# --- AUTHENTIFICATION ---

def get_valid_token():
    """Tente de récupérer un token, retourne None si échec (mode dégradé)."""
    global current_token, token_expiry
    
    # Si on a un token valide, on le garde
    if current_token and time.time() < (token_expiry - 10):
        return current_token

    if not CLIENT_SECRET:
        print("⚠️ [AUTH] Pas de CLIENT_SECRET dans .env -> Mode sans token")
        return None

    try:
        url = f"{KEYCLOAK_URL}/realms/{REALM}/protocol/openid-connect/token"
        payload = {
            "grant_type": "client_credentials",
            "client_id": CLIENT_ID,
            "client_secret": CLIENT_SECRET
        }
        r = requests.post(url, data=payload, timeout=2)
        
        if r.status_code == 200:
            data = r.json()
            current_token = data["access_token"]
            token_expiry = time.time() + data["expires_in"]
            # On n'affiche le succès qu'une fois pour ne pas spammer
            return current_token
        else:
            # On affiche l'erreur mais on ne bloque pas le script
            print(f"⚠️ [AUTH] Échec Keycloak ({r.status_code}) -> Mode sans token")
            return None
    except Exception as e:
        print(f"⚠️ [AUTH] Erreur connexion ({e}) -> Mode sans token")
        return None

def get_headers():
    """Retourne les headers avec ou sans token."""
    token = get_valid_token()
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    return headers

# --- API HTTP ---

def send_position_api(vid, lat, lon):
    url = f"{API_BASE_URL}/vehicules/{vid}/position"
    payload = {"latitude": float(lat), "longitude": float(lon)}
    
    try:
        # On utilise get_headers() qui marche même sans token
        r = requests.post(url, json=payload, headers=get_headers(), timeout=1)
        if r.status_code == 200:
            print(f"   ☁️ [API] Pos V-{vid} OK")
        elif r.status_code == 401:
            print("   ⚠️ [API] 401 Unauthorized (Token invalide ou API sécurisée)")
            global current_token
            current_token = None # Force le refresh pour la prochaine fois
        else:
            print(f"   ⚠️ [API] Erreur {r.status_code}: {r.text}")
    except Exception as e:
        print(f"   ❌ [API] Erreur : {e}")

def update_status_api(vid, stat_code_str):
    config = STATUS_MAPPING.get(stat_code_str)
    if not config: return

    url = f"{API_BASE_URL}/vehicules/{vid}/etat"
    try:
        r = requests.put(url, json=config, headers=get_headers(), timeout=1)
        if r.status_code == 200:
            print(f"   ☁️ [API] Statut V-{vid} -> {config['statut']}")
    except: pass

# --- RABBITMQ ---

def publish_rabbitmq_incident(incident_data):
    try:
        creds = pika.PlainCredentials(RABBIT_USER, RABBIT_PASS)
        conn = pika.BlockingConnection(pika.ConnectionParameters(host=RABBIT_HOST, port=RABBIT_PORT, credentials=creds))
        ch = conn.channel()
        ch.queue_declare(queue=RABBIT_QUEUE, durable=True)
        ch.basic_publish(exchange='', routing_key=RABBIT_QUEUE, body=json.dumps(incident_data))
        print(f"   🐰 [RABBIT] Incident publié : {incident_data['type']}")
        conn.close()
    except Exception as e: print(f"   ❌ RabbitMQ: {e}")

# --- PARSING ---

def parse_line(line):
    line = line.strip()
    if not line: return

    match = re.search(r'[A-Z]{3,}', line)
    if not match: return
    clean_line = line[match.start():].strip()
    parts = clean_line.split('|')
    msg_type = parts[0]
    
    data = {}
    for part in parts[1:]:
        if ':' in part:
            k, v = part.split(':')
            data[k] = v

    vid = data.get("VEHICULE", "?")
    
    if msg_type == "POSITION":
        lat, lon = data.get("LATITUDE"), data.get("LONGITUDE")
        if lat and lon:
            vehicle_positions[vid] = (float(lat), float(lon))
            print(f"📍 [POS] V-{vid} | {lat}, {lon}")
            send_position_api(vid, lat, lon)

    elif msg_type == "STATUT":
        stat = data.get("ETAT")
        info = data.get("INFO", "0")
        print(f"🔔 [STA] V-{vid} : Code {stat} (Info: {info})")
        update_status_api(vid, stat)

    elif msg_type == "DEMANDE":
        code_str = data.get("RESSOURCE", "0")
        qte_val = int(data.get("QUANTITE", "0"))
        
        real_qty = qte_val
        res_name = "INCONNU"

        # Protection EAU : Si c'est explicitement de l'eau, on ne décode pas
        if code_str == "0" or code_str == "EAU":
            res_name = "EAU"
            real_qty = qte_val
        # Sinon, si quantité > 100, on applique le hack des renforts
        elif qte_val >= 100:
            subtype = str(qte_val % 100)
            real_qty = qte_val // 100
            res_name = RESOURCE_NAMES.get(subtype, f"TYPE_{subtype}")
        else:
            res_name = RESOURCE_NAMES.get(code_str, f"CODE_{code_str}")

        print(f"📢 [REQ] V-{vid} : {res_name} (Qté: {real_qty})")
        
        if "RENFORT" in res_name:
            last_pos = vehicle_positions.get(vid, (45.7640, 4.8357))
            publish_rabbitmq_incident({
                "type": res_name.lower(),
                "latitude": last_pos[0],
                "longitude": last_pos[1],
                "gravite": 1,
                "severity": 1,
                "statut": "NEW"
            })

def connect_serial():
    try: return serial.Serial(SERIAL_PORT, BAUD_RATE, timeout=1)
    except:
        print(f"❌ Erreur port {SERIAL_PORT}")
        sys.exit(1)

def main():
    ser = connect_serial()
    ser.reset_input_buffer()
    print("🚀 Passerelle IoT Démarrée")
    
    # Vérification initiale du secret
    if CLIENT_SECRET:
        print("✅ Secret trouvé dans .env")
    else:
        print("⚠️ Pas de secret dans .env -> Mode API non sécurisée uniquement")

    while True:
        try:
            if ser.in_waiting > 0:
                line = ser.readline().decode('utf-8', errors='ignore')
                parse_line(line)
            else: time.sleep(0.01)
        except KeyboardInterrupt: break
        except Exception as e: print(f"Erreur: {e}")

if __name__ == "__main__":
    main()