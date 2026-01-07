#include "MicroBit.h"

// Include TinyAES library
extern "C" {
    #include "microbit_aes_ccm.h"
}

#include "message_protocol.h"

MicroBit uBit;

// ===== DÉCHIFFREMENT AES-128-CTR + VÉRIFICATION MAC =====

// Clé AES-128 partagée (16 bytes) - IDENTIQUE à M1
const uint8_t AES_SHARED_KEY[16] = {
    'L', 'Y', 'O', 'N', '_', 'P', 'O', 'M',
    'P', 'I', 'E', 'R', 'S', '_', '2', '6'
};

// Context CCM global
microbit_ccm_context_t ccm_ctx;

// Function to send ACK back to M1
void sendACK(uint32_t timestamp) {
    ACKMessage ack;
    ack.msg_type = MSG_TYPE_ACK;
    ack.timestamp = timestamp;
    
    uint8_t encrypted[CCM_NONCE_SIZE + sizeof(ACKMessage) + CCM_TAG_SIZE];
    uint16_t encrypted_len = 0;
    
    int result = microbit_ccm_encrypt(&ccm_ctx,
                                      (const uint8_t*)&ack,
                                      sizeof(ACKMessage),
                                      encrypted + CCM_NONCE_SIZE,
                                      &encrypted_len);
    
    if (result == 0) {
        // Prepend nonce
        memcpy(encrypted, ccm_ctx.nonce, CCM_NONCE_SIZE);
        uBit.radio.datagram.send(encrypted, CCM_NONCE_SIZE + encrypted_len);
        uBit.display.print("A");  // ACK sent
        uBit.sleep(50);
        uBit.display.clear();
    }
}

// Function to send ALERT back to M1
void sendAlert(uint8_t alert_code) {
    AlertMessage alert;
    alert.msg_type = MSG_TYPE_ALERT;
    alert.alert_code = alert_code;
    
    uint8_t encrypted[CCM_NONCE_SIZE + sizeof(AlertMessage) + CCM_TAG_SIZE];
    uint16_t encrypted_len = 0;
    
    int result = microbit_ccm_encrypt(&ccm_ctx,
                                      (const uint8_t*)&alert,
                                      sizeof(AlertMessage),
                                      encrypted + CCM_NONCE_SIZE,
                                      &encrypted_len);
    
    if (result == 0) {
        // Prepend nonce
        memcpy(encrypted, ccm_ctx.nonce, CCM_NONCE_SIZE);
        uBit.radio.datagram.send(encrypted, CCM_NONCE_SIZE + encrypted_len);
        uBit.display.print("!");  // Alert sent
        uBit.sleep(100);
        uBit.display.clear();
    }
}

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
    uBit.display.clear();
    
    while (true) {
        // Check button A for alert
        if (uBit.buttonA.isPressed()) {
            sendAlert(0x01);  // Alert code 0x01 = button pressed
            uBit.sleep(500);  // Debounce
        }
        
        // Receive encrypted GPS from M1
        PacketBuffer packet = uBit.radio.datagram.recv();
        
        if (packet.length() > CCM_NONCE_SIZE) {
            int len = packet.length();
            const uint8_t* packet_data = packet.getBytes();
            
            // Extract nonce from packet
            memcpy(ccm_ctx.nonce, packet_data, CCM_NONCE_SIZE);
            
            // Decrypt GPS data with MAC verification
            uint8_t decrypted[CCM_MAX_DATA_SIZE];
            uint16_t decrypted_len = 0;
            
            int result = microbit_ccm_decrypt(&ccm_ctx,
                                              packet_data + CCM_NONCE_SIZE,
                                              len - CCM_NONCE_SIZE,
                                              decrypted,
                                              &decrypted_len);
            
            if (result == 0 && decrypted_len > 0) {
                // Check message type
                if (decrypted[0] == MSG_TYPE_GPS) {
                    GPSMessage* gps = (GPSMessage*)decrypted;
                    
                    // Flash R (received)
                    uBit.display.print("R");
                    
                    // Send binary GPS data to PC2 (8 bytes: 4 lat + 4 lon)
                    uBit.serial.send((uint8_t*)&gps->latitude, sizeof(float));
                    uBit.serial.send((uint8_t*)&gps->longitude, sizeof(float));
                    
                    uBit.sleep(50);
                    uBit.display.clear();
                    
                    // Send ACK back to M1
                    sendACK(uBit.systemTime());
                }
            } else {
                // Decryption failed or MAC invalid
                uBit.display.print("E");
                uBit.sleep(100);
                uBit.display.clear();
            }
        }
        
        uBit.sleep(1);
    }
    
    release_fiber();
}
