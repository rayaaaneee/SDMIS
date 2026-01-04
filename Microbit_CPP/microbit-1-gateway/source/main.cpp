#include "MicroBit.h"

// Include TinyAES library
extern "C" {
    #include "microbit_aes_ccm.h"
}

MicroBit uBit;

// ===== CHIFFREMENT AES-128-CTR + MAC =====

// Clé AES-128 partagée (16 bytes)
const uint8_t AES_SHARED_KEY[16] = {
    'L', 'Y', 'O', 'N', '_', 'P', 'O', 'M',
    'P', 'I', 'E', 'R', 'S', '_', '2', '6'
};

// Context CCM global
microbit_ccm_context_t ccm_ctx;

int main() {
    uBit.init();
    
    // Configurer le port série
    uBit.serial.baud(115200);
    
    // Configurer la radio
    uBit.radio.enable();
    uBit.radio.setGroup(1);
    uBit.radio.setTransmitPower(7);
    
    // Initialiser AES-CCM
    microbit_ccm_init(&ccm_ctx, AES_SHARED_KEY);
    
    uBit.display.scroll("M1-AES");
    uBit.display.clear();
    
    ManagedString buffer = "";
    
    while (true) {
        int c = uBit.serial.read(ASYNC);
        
        if (c != MICROBIT_NO_DATA) {
            if (c == '\n') {
                if (buffer.length() > 0 && buffer.length() <= CCM_MAX_DATA_SIZE) {
                    // Flash R (received from PC)
                    uBit.display.print("R");
                    
                    // Prepare buffers
                    uint8_t encrypted[CCM_MAX_DATA_SIZE + CCM_TAG_SIZE + CCM_NONCE_SIZE];
                    uint16_t encrypted_len = 0;
                    
                    // Encrypt with AES-CCM
                    int result = microbit_ccm_encrypt(&ccm_ctx,
                                                      (const uint8_t*)buffer.toCharArray(),
                                                      buffer.length(),
                                                      encrypted + CCM_NONCE_SIZE,  // Leave space for nonce
                                                      &encrypted_len);
                    
                    if (result == 0) {
                        // Prepend nonce to packet: [nonce || encrypted_data || tag]
                        memcpy(encrypted, ccm_ctx.nonce, CCM_NONCE_SIZE);
                        
                        // Send via radio
                        uBit.radio.datagram.send(encrypted, CCM_NONCE_SIZE + encrypted_len);
                        
                        uBit.sleep(50);
                        uBit.display.print("T");  // Transmitted
                        uBit.sleep(50);
                        uBit.display.clear();
                    } else {
                        // Encryption error
                        uBit.display.print("E");
                        uBit.sleep(200);
                        uBit.display.clear();
                    }
                    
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
