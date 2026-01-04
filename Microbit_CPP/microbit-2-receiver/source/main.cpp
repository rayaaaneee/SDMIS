#include "MicroBit.h"

// Include TinyAES library
extern "C" {
    #include "microbit_aes_ccm.h"
}

MicroBit uBit;

// ===== DÉCHIFFREMENT AES-128-CTR + VÉRIFICATION MAC =====

// Clé AES-128 partagée (16 bytes) - IDENTIQUE à M1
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
    
    uBit.display.scroll("M2-AES");
    
    while (true) {
        // Recevoir un paquet radio
        PacketBuffer packet = uBit.radio.datagram.recv();
        
        if (packet.length() > CCM_NONCE_SIZE) {
            int len = packet.length();
            const uint8_t* packet_data = packet.getBytes();
            
            // Extract nonce from packet: [nonce || encrypted_data || tag]
            memcpy(ccm_ctx.nonce, packet_data, CCM_NONCE_SIZE);
            
            // Decrypt the rest
            uint8_t decrypted[CCM_MAX_DATA_SIZE];
            uint16_t decrypted_len = 0;
            
            int result = microbit_ccm_decrypt(&ccm_ctx,
                                              packet_data + CCM_NONCE_SIZE,
                                              len - CCM_NONCE_SIZE,
                                              decrypted,
                                              &decrypted_len);
            
            if (result == 0) {
                // Authentication + decryption successful
                uBit.display.print("R");  // Valid message
                uBit.sleep(50);
                uBit.display.clear();
                
                // Null-terminate and send via USB
                decrypted[decrypted_len] = '\0';
                uBit.serial.send((char*)decrypted);
                uBit.serial.send("\r\n");
            } else {
                // Authentication failed or error
                uBit.display.print("E");  // Error
                uBit.sleep(100);
                uBit.display.clear();
            }
        }
        
        uBit.sleep(10);
    }
    
    release_fiber();
}
