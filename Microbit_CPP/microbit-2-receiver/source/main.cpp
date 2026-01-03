#include "MicroBit.h"

MicroBit uBit;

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
            // Convertir en chaîne
            ManagedString data((char*)packet.getBytes(), packet.length());
            
            // Juste un flash rapide
            uBit.display.print("R");
            uBit.sleep(50);
            uBit.display.clear();
            
            // Envoyer via série USB
            uBit.serial.send(data);
            uBit.serial.send("\r\n");
        }
        
        uBit.sleep(10);
    }
    
    release_fiber();
}
