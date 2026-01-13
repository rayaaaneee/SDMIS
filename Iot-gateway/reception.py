import serial
import time
import sys
import re

# === CONFIGURATION ===
SERIAL_PORT = "COM4"  # Vérifiez votre port
BAUD_RATE = 115200

# === DICTIONNAIRES ===
STATUS_NAMES = {
    "0": "✅ DISPONIBLE",
    "1": "🚨 SUR INTERVENTION",
    "2": "🚑 TRANSPORT HÔPITAL",
    "3": "🏠 RETOUR BASE"
}

HOPITAUX_NAMES = {
    "0": "Edouard Herriot", "1": "Lyon Sud", "2": "Croix-Rousse",
    "3": "Desgenettes", "4": "Saint-Joseph"
}

RESOURCE_NAMES = {
    "0": "💧 EAU", 
    "1": "💊 MÉDICAMENTS", 
    "2": "🛠️ MATÉRIEL",
    "3": "👮 RENFORTS GÉNÉRIQUES",
    "10": "🐕 ÉQUIPE CYNOPHILE", 
    "11": "🤿 ÉQUIPE PLONGÉE", 
    "12": "🧗 GROUPE GRIMP",
    "13": "☣️ UNITÉ NRBC", 
    "14": "🔥 RENFORT INCENDIE"
}

def connect():
    try:
        ser = serial.Serial(SERIAL_PORT, BAUD_RATE, timeout=1)
        print(f"✅ Connecté au port {SERIAL_PORT}")
        print("📡 En attente de messages tactiques...")
        return ser
    except serial.SerialException:
        print(f"❌ Impossible d'ouvrir le port {SERIAL_PORT}")
        sys.exit(1)

def parse_line(raw_line):
    try:
        # Nettoyage (supprime les parasites \x00 du début)
        match = re.search(r'[A-Z]{3,}', raw_line)
        if not match: return
        clean_line = raw_line[match.start():].strip()
        
        parts = clean_line.split('|')
        msg_type = parts[0]
        
        # Extraction clé:valeur
        data = {}
        for part in parts[1:]:
            if ':' in part:
                key, val = part.split(':')
                data[key] = val

        seq = data.get("SEQ", "?")
        vid = data.get("VEHICULE", "?")

        # --- TRAITEMENT ---
        
        if msg_type == "POSITION":
            lat = data.get("LATITUDE", "0")
            lon = data.get("LONGITUDE", "0")
            print(f"📍 [POS] V-{vid:<3} | {lat}, {lon}")

        elif msg_type == "STATUT":
            etat = data.get("ETAT", "INCONNU")
            info = data.get("INFO", "0")
            
            stat_name = STATUS_NAMES.get(info if etat=="HOPITAL" else "X", f"Statut {etat}")
            
            detail = ""
            icon = "🔔"
            
            if etat == "DISPONIBLE": 
                icon = "✅"
                stat_name = "DISPONIBLE"
            elif etat == "INTERVENTION": 
                icon = "🚨"
                stat_name = "SUR INTERVENTION"
            elif etat == "HOPITAL": 
                icon = "🚑"
                stat_name = "TRANSPORT HÔPITAL"
                hopital = HOPITAUX_NAMES.get(info, f"Code {info}")
                detail = f" -> 🏥 {hopital}"

            print(f"{icon} [STA] V-{vid:<3} : {stat_name}{detail}")

        elif msg_type == "DEMANDE":
            ressource_txt = data.get("RESSOURCE", "?") # Ex: "RENFORTS" ou "INCONNU"
            qte_str = data.get("QUANTITE", "0")
            qte_val = int(qte_str)
            
            # DÉCODAGE INTELLIGENT (Le Hack)
            # Si quantité > 100 ou si Ressource est RENFORTS/INCONNU
            if qte_val >= 100:
                subtype = str(qte_val % 100) # Les 2 derniers chiffres (ex: 11)
                real_qty = qte_val // 100    # Le reste (ex: 1)
                
                # On remplace le nom générique par le nom précis
                res_name = RESOURCE_NAMES.get(subtype, f"SPÉCIAL ({subtype})")
                qte_final = real_qty
            else:
                # Cas normal
                res_name = ressource_txt
                qte_final = qte_val
                if ressource_txt == "EAU": res_name = RESOURCE_NAMES["0"]

            print(f"\n📢 [REQ] VÉHICULE {vid} DEMANDE :")
            print(f"   👉 {res_name}")
            print(f"   📦 Quantité : {qte_final}\n")

    except Exception as e:
        print(f"⚠️ Erreur : {e} | Ligne : {raw_line}")

def main():
    ser = connect()
    ser.reset_input_buffer()

    while True:
        try:
            if ser.in_waiting > 0:
                line = ser.readline().decode('utf-8', errors='ignore')
                parse_line(line)
            else:
                time.sleep(0.01)
        except KeyboardInterrupt:
            break
        except Exception as e:
            print(f"Erreur : {e}")
            break
    ser.close()

if __name__ == "__main__":
    main()