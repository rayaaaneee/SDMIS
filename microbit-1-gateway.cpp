#include "MicroBit.h"

MicroBit uBit;

/**
 * MICRO:BIT #1 - PASSERELLE (Gateway)
 * Reçoit données du PC via USB série
 * Chiffre les données (XOR simple)
 * Transmet via radio au micro:bit #2
 */

// Configuration
const uint8_t RADIO_GROUP = 1;
const uint8_t XOR_KEY = 0x5A; // Clé de chiffrement XOR (90 en décimal)

// Buffer pour la réception série
ManagedString serialBuffer = "";

/**
 * Chiffrement XOR simple
 * @param data Chaîne à chiffrer
 * @return Chaîne chiffrée
 */
ManagedString chiffrerXOR(ManagedString data) {
    int len = data.length();
    char* encrypted = new char[len + 1];
    
    for (int i = 0; i < len; i++) {
        encrypted[i] = data.charAt(i) ^ XOR_KEY;
    }
    encrypted[len] = '\0';
    
    ManagedString result(encrypted);
    delete[] encrypted;
    return result;
}

/**
 * Callback de réception série
 */
void onSerialReceived(MicroBitEvent) {
    // Lire les données disponibles
    ManagedString received = uBit.serial.readUntil("\n");
    
    if (received.length() > 0) {
        // Afficher un indicateur de réception
        uBit.display.print("R");
        
        // Chiffrer les données
        ManagedString encrypted = chiffrerXOR(received);
        
        // Envoyer via radio
        uBit.radio.datagram.send(encrypted);
        
        // Feedback visuel
        uBit.display.print("T");
        uBit.sleep(300);
        uBit.display.clear();
        
        // Debug: afficher sur série PC (optionnel)
        uBit.serial.send("SENT: ");
        uBit.serial.send(received);
        uBit.serial.send("\r\n");
    }
}

int main() {
    // Initialisation
    uBit.init();
    
    // Configuration série
    uBit.serial.baud(115200);
    uBit.serial.send("Micro:bit #1 - Gateway READY\r\n");
    
    // Configuration radio
    uBit.radio.enable();
    uBit.radio.setGroup(RADIO_GROUP);
    uBit.radio.setTransmitPower(7); // Puissance max
    
    // Événement de réception série
    uBit.messageBus.listen(MICROBIT_ID_SERIAL, MICROBIT_SERIAL_EVT_DELIM_MATCH, onSerialReceived);
    uBit.serial.eventOn("\n");
    
    // Icône de démarrage
    uBit.display.scroll("M1");
    uBit.display.print(uBit.display.image("90009:09090:00900:09090:90009\n"));
    
    // Boucle principale
    while (true) {
        uBit.sleep(100);
    }
    
    release_fiber();
}
