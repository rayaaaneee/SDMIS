#include "MicroBit.h"

MicroBit uBit;

int main() {
    uBit.init();
    
    // Test simple : afficher "OK" en boucle
    while (true) {
        uBit.display.scroll("OK");
        uBit.sleep(1000);
    }
}
