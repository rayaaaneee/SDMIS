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

# Charger les variables du fichier .env
load_dotenv()

# ================= CONFIGURATION =================
SERIAL_PORT = "COM4"
BAUD_RATE = 115200

# API & KEYCLOAK
API_BASE_URL = "http://localhost:8081/api"
KEYCLOAK_URL = "http://localhost:8080"
REALM = "sdmis-realm"
CLIENT_ID = "sdmis-iot"
CLIENT_SECRET = os.getenv("CLIENT_SECRET")

# RABBITMQ
RABBIT_HOST = "localhost"
RABBIT_PORT = 5672
RABBIT_USER = "admin"
RABBIT_PASS = "admin"
RABBIT_QUEUE = "incidents.in"

# ================= DONNÉES MÉTIER =================
vehicle_positions = {}
current_token = None
token_expiry = 0

# Mapping des statuts
STATUS_MAPPING = {
    "0": {"status": "CASERNE", "availability": True},
    "1": {"status": "EN_INTERVENTION", "availability": False},
    "2": {"status": "EN_INTERVENTION", "availability": False},
    "3": {"status": "INDISPONIBLE", "availability": False}
}

RESOURCE_NAMES = {
    "0": "EAU", "1": "MEDICAMENTS", "2": "MATERIEL",
    "10": "RENFORT_CYNOPHILE", "11": "RENFORT_PLONGEE", 
    "12": "RENFORT_GRIMP", "13": "RENFORT_NRBC", "14": "RENFORT_INCENDIE"
}

# ================= AUTHENTIFICATION =================

def get_valid_token():
    global current_token, token_expiry
    if current_token and time.time() < (token_expiry - 10):
        return current_token

    if not CLIENT_SECRET:
        print("❌ [AUTH] Pas de CLIENT_SECRET dans .env")
        return None

    url = f"{KEYCLOAK_URL}/auth/realms/{REALM}/protocol/openid-connect/token"
    
    payload = {
        "grant_type": "client_credentials",
        "client_id": CLIENT_ID,
        "client_secret": CLIENT_SECRET
    }
    
    try:
        r = requests.post(url, data=payload, timeout=2)
        if r.status_code == 200:
            data = r.json()
            current_token = data["access_token"]
            token_expiry = time.time() + data["expires_in"]
            return current_token
        else:
            print(f"⚠️ [AUTH] Échec : {r.status_code} - {r.text}")
            return None
    except Exception as e:
        print(f"⚠️ [AUTH] Erreur connexion : {e}")
        return None

def get_headers():
    token = get_valid_token()
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    return headers

# ================= APPELS API HTTP =================

def send_position_api(vid, lat, lon):
    # Route: POST /api/vehicles/{id}/position
    url = f"{API_BASE_URL}/vehicles/{vid}/position"
    payload = {"latitude": float(lat), "longitude": float(lon)}
    
    try:
        r = requests.post(url, json=payload, headers=get_headers(), timeout=1)
        if r.status_code == 200:
            print(f"   ☁️ [API] Pos V-{vid} OK")
        elif r.status_code == 401:
            print("   ⚠️ [API] 401 Token expiré")
            global current_token
            current_token = None
        else:
            print(f"   ⚠️ [API] Erreur {r.status_code}")
    except Exception as e:
        print(f"   ❌ [API] Exception : {e}")

def update_status_api(vid, stat_code_str):
    config = STATUS_MAPPING.get(stat_code_str)
    if not config: return

    # 🔴 CORRECTION : Route /state
    url = f"{API_BASE_URL}/vehicles/{vid}/state"
    
    # 🔴 CORRECTION : Body avec clés status/availability (anglais)
    payload = {
        "status": config["status"],
        "availability": config["availability"]
    }
    
    try:
        r = requests.put(url, json=payload, headers=get_headers(), timeout=1)
        if r.status_code == 200:
            print(f"   ☁️ [API] État V-{vid} -> {config['status']}")
        else:
            print(f"   ⚠️ [API] Erreur État {r.status_code}: {r.text}")
    except: pass

# ================= RABBITMQ (INCIDENTS) =================

def publish_rabbitmq_incident(incident_data):
    try:
        creds = pika.PlainCredentials(RABBIT_USER, RABBIT_PASS)
        conn = pika.BlockingConnection(pika.ConnectionParameters(host=RABBIT_HOST, port=RABBIT_PORT, credentials=creds))
        ch = conn.channel()
        ch.queue_declare(queue=RABBIT_QUEUE, durable=True)
        
        ch.basic_publish(exchange='', routing_key=RABBIT_QUEUE, body=json.dumps(incident_data))
        print(f"   🐰 [RABBIT] Renfort demandé : {incident_data['type']}")
        conn.close()
    except Exception as e:
        print(f"   ❌ [RABBIT] Erreur: {e}")

# ================= TRAITEMENT DES DONNÉES =================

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
    
    # --- 1. POSITION ---
    if msg_type == "POSITION":
        lat, lon = data.get("LATITUDE"), data.get("LONGITUDE")
        if lat and lon:
            vehicle_positions[vid] = (float(lat), float(lon))
            print(f"📍 [POS] V-{vid} | {lat}, {lon}")
            send_position_api(vid, lat, lon)

    # --- 2. STATUT ---
    elif msg_type == "STATUT":
        stat = data.get("ETAT")
        info = data.get("INFO", "0")
        print(f"🔔 [STA] V-{vid} : Code {stat} (Info: {info})")
        update_status_api(vid, stat)

    # --- 3. DEMANDE ---
    elif msg_type == "DEMANDE":
        code_str = data.get("RESSOURCE", "0")
        qte_val = int(data.get("QUANTITE", "0"))
        
        real_qty = qte_val
        res_name = "INCONNU"

        if code_str == "0" or code_str == "EAU":
            res_name = "EAU"
            real_qty = qte_val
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
                "severity": 1,
                "status": "NEW"
            })

# ================= MAIN =================

def connect_serial():
    try: return serial.Serial(SERIAL_PORT, BAUD_RATE, timeout=1)
    except:
        print(f"❌ Erreur ouverture port {SERIAL_PORT}")
        sys.exit(1)

def main():
    ser = connect_serial()
    ser.reset_input_buffer()
    
    print("-" * 50)
    print("🚀 Passerelle IoT SDMIS (Route /state corrigée)")
    print(f"📡 API:  {API_BASE_URL}/vehicles")
    print("-" * 50)

    if get_valid_token():
        print("✅ Auth OK")
    else:
        print("⚠️ Auth échouée (Check .env)")

    while True:
        try:
            if ser.in_waiting > 0:
                line = ser.readline().decode('utf-8', errors='ignore')
                parse_line(line)
            else:
                time.sleep(0.01)
        except KeyboardInterrupt:
            print("\nArrêt...")
            break
        except Exception as e:
            print(f"Erreur: {e}")
            time.sleep(1)

    ser.close()

if __name__ == "__main__":
    main()