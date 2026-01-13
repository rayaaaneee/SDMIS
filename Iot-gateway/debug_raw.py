import serial
import time
import sys

# CONFIGURATION
SERIAL_PORT = "COM4"  # Vérifiez votre port
BAUD_RATE = 115200

def main():
    try:
        print(f"🕵️  ESPION SÉRIE SUR {SERIAL_PORT}...")
        print("🔴 Copiez-collez les lignes qui s'affichent ci-dessous :")
        print("-" * 50)
        
        ser = serial.Serial(SERIAL_PORT, BAUD_RATE, timeout=1)
        
        while True:
            if ser.in_waiting > 0:
                # Lecture brute des bytes
                raw_data = ser.readline()
                
                # Tentative de décodage propre pour l'affichage
                try:
                    text_data = raw_data.decode('utf-8', errors='replace').strip()
                except:
                    text_data = "???"
                
                # Affiche la version Texte ET la version Bytes (pour voir les caractères cachés)
                print(f"RAW > {raw_data}")
                print(f"TXT > {text_data}")
                print("-" * 20)
                
            time.sleep(0.01)

    except serial.SerialException:
        print(f"❌ Erreur : Impossible d'ouvrir {SERIAL_PORT}. Vérifiez qu'aucun autre script ne l'utilise.")
    except KeyboardInterrupt:
        print("\nArrêt.")
        if 'ser' in locals() and ser.is_open: ser.close()

if __name__ == "__main__":
    main()