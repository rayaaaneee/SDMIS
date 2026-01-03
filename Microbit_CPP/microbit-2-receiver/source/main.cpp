#include "MicroBit.h"

MicroBit uBit;

// ===== DÉCHIFFREMENT XOR + VÉRIFICATION CHECKSUM =====
const char SECRET_KEY[] = "LYON_POMPIERS_2026_SECRET_KEY";
const int KEY_LENGTH = 29;

// Fonction de déchiffrement XOR avec vérification checksum
bool decryptData(char* data, int len) {
    // Vérifier qu'on a au moins 1 byte de données + 1 byte checksum
    if (len < 2) {
        return false;
    }
    
    // Le dernier byte est le checksum
    int dataLen = len - 1;
    uint8_t receivedChecksum = (uint8_t)data[dataLen];
    
    // Calculer le checksum des données chiffrées
    uint8_t calculatedChecksum = 0;
    for (int i = 0; i < dataLen; i++) {
        calculatedChecksum ^= (uint8_t)data[i];
    }
    
    // Vérifier l'intégrité
    if (receivedChecksum != calculatedChecksum) {
        return false;  // Message corrompu !
    }
    
    // Déchiffrer avec XOR (même opération que chiffrement)
    for (int i = 0; i < dataLen; i++) {
        data[i] ^= SECRET_KEY[i % KEY_LENGTH];
    }
    
    // Terminer la chaîne (sans le checksum)
    data[dataLen] = '\0';
    
    return true;  // Succès
}

int main() {
    uBit.init();
    
    // Configurer le port série
    uBit.serial.baud(115200);
    
    // Configurer la radio
    uBit.radio.enable();
    uBit.radio.setGroup(1);
    uBit.radio.setTransmitPower(7);
    
    uBit.display.scroll("M2");
    
    while (true) {
        // Recevoir un paquet radio
        PacketBuffer packet = uBit.radio.datagram.recv();
        
        if (packet.length() > 0) {
            // Copier dans un buffer modifiable
            int len = packet.length();
            char encrypted[len + 1];
            memcpy(encrypted, packet.getBytes(), len);
            encrypted[len] = '\0';
            
            // Déchiffrer et vérifier checksum
            if (decryptData(encrypted, len)) {
                // Message valide : flash R
                uBit.display.print("R");
                uBit.sleep(50);
                uBit.display.clear();
                
                // Envoyer via série USB (données déchiffrées)
                uBit.serial.send(encrypted);
                uBit.serial.send("\r\n");
            } else {
                // Message corrompu : flash E (Error)
                uBit.display.print("E");
                uBit.sleep(100);
                uBit.display.clear();
            }
        }
        
        uBit.sleep(10);
    }
    
    release_fiber();
}
