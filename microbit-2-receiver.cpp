#include "MicroBit.h"

MicroBit uBit;

/**
 * MICRO:BIT #2 - RÉCEPTEUR
 * Reçoit données chiffrées via radio du micro:bit #1
 * Déchiffre les données (XOR)
 * Transmet au PC #2 via USB série
 * Envoie ACK au micro:bit #1
 */

// Configuration
const uint8_t RADIO_GROUP = 1;
const uint8_t XOR_KEY = 0x5A; // Même clé que micro:bit #1

/**
 * Déchiffrement XOR (identique au chiffrement)
 * @param encrypted Chaîne chiffrée
 * @return Chaîne déchiffrée
 */
ManagedString dechiffrerXOR(ManagedString encrypted) {
    int len = encrypted.length();
    char* decrypted = new char[len + 1];
    
    for (int i = 0; i < len; i++) {
        decrypted[i] = encrypted.charAt(i) ^ XOR_KEY;
    }
    decrypted[len] = '\0';
    
    ManagedString result(decrypted);
    delete[] decrypted;
    return result;
}

/**
 * Callback de réception radio
 */
void onRadioReceived(MicroBitEvent) {
    // Recevoir le paquet radio
    PacketBuffer packet = uBit.radio.datagram.recv();
    
    if (packet.length() > 0) {
        // Convertir en ManagedString
        ManagedString encrypted((char*)packet.getBytes(), packet.length());
        
        // Déchiffrer
        ManagedString decrypted = dechiffrerXOR(encrypted);
        
        // Afficher indicateur de réception
        uBit.display.print("R");
        
        // Envoyer au PC #2 via série
        uBit.serial.send(decrypted);
        uBit.serial.send("\r\n");
        
        // Envoyer ACK au micro:bit #1
        uBit.radio.datagram.send("ACK");
        
        // Feedback visuel
        uBit.display.print("T");
        uBit.sleep(300);
        uBit.display.clear();
        
        // Statistiques (optionnel)
        static int msgCount = 0;
        msgCount++;
        if (msgCount % 10 == 0) {
            uBit.display.scroll(msgCount);
        }
    }
}

int main() {
    // Initialisation
    uBit.init();
    
    // Configuration série
    uBit.serial.baud(115200);
    uBit.serial.send("Micro:bit #2 - Receiver READY\r\n");
    
    // Configuration radio
    uBit.radio.enable();
    uBit.radio.setGroup(RADIO_GROUP);
    uBit.radio.setTransmitPower(7);
    
    // Événement de réception radio
    uBit.messageBus.listen(MICROBIT_ID_RADIO, MICROBIT_RADIO_EVT_DATAGRAM, onRadioReceived);
    
    // Icône de démarrage
    uBit.display.scroll("M2");
    uBit.display.print(uBit.display.image("00900:09090:90909:09090:00900\n"));
    
    // Boucle principale
    while (true) {
        uBit.sleep(100);
    }
    
    release_fiber();
}
