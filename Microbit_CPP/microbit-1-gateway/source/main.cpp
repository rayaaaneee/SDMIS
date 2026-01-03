#include "MicroBit.h"

MicroBit uBit;

// ===== CHIFFREMENT XOR + CHECKSUM =====
const char SECRET_KEY[] = "LYON_POMPIERS_2026_SECRET_KEY";
const int KEY_LENGTH = 29;

// Fonction de chiffrement XOR avec checksum
void encryptData(char* data, int len) {
    // Étape 1 : XOR avec la clé secrète
    for (int i = 0; i < len; i++) {
        data[i] ^= SECRET_KEY[i % KEY_LENGTH];
    }
    
    // Étape 2 : Calculer le checksum
    uint8_t checksum = 0;
    for (int i = 0; i < len; i++) {
        checksum ^= (uint8_t)data[i];
    }
    
    // Étape 3 : Ajouter le checksum à la fin
    data[len] = (char)checksum;
}

int main() {
    uBit.init();
    
    // Configurer le port série
    uBit.serial.baud(115200);
    
    // Configurer la radio
    uBit.radio.enable();
    uBit.radio.setGroup(1);
    uBit.radio.setTransmitPower(7);
    
    uBit.display.scroll("M1");
    uBit.display.clear();
    
    ManagedString buffer = "";
    
    while (true) {
        int c = uBit.serial.read(ASYNC);
        
        if (c != MICROBIT_NO_DATA) {
            if (c == '\n') {
                if (buffer.length() > 0) {
                    // Flash rapide
                    uBit.display.print("R");
                    
                    // Copier dans un buffer modifiable
                    int len = buffer.length();
                    uint8_t encrypted[len + 2];  // +1 pour checksum, +1 pour sécurité
                    memcpy(encrypted, buffer.toCharArray(), len);
                    
                    // Chiffrer + ajouter checksum
                    encryptData((char*)encrypted, len);
                    
                    // Envoyer les données chiffrées par radio
                    uBit.radio.datagram.send(encrypted, len + 1);  // +1 pour inclure checksum
                    
                    uBit.sleep(50);
                    uBit.display.print("T");
                    uBit.sleep(50);
                    uBit.display.clear();
                    
                    buffer = "";
                }
            } else if (c != '\r') {
                char temp[2] = {(char)c, '\0'};
                buffer = buffer + ManagedString(temp);
            }
        }
        
        uBit.sleep(1);
    }
    
    release_fiber();
}
