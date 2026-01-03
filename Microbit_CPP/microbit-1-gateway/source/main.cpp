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
                    
                    // Envoyer direct par radio
                    uBit.radio.datagram.send(buffer);
                    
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
