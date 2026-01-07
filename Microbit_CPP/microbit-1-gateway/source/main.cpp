#include "MicroBit.h"

// Include TinyAES library
extern "C" {
    #include "microbit_aes_ccm.h"
}

#include "message_protocol.h"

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
    
    uint8_t gps_buffer[8];  // Buffer for binary GPS data (4 lat + 4 lon)
    int gps_index = 0;
    
    while (true) {
        // ===== 1. Check for messages from M2 (radio) =====
        PacketBuffer rx_packet = uBit.radio.datagram.recv();
        if (rx_packet.length() > CCM_NONCE_SIZE) {
            int len = rx_packet.length();
            const uint8_t* packet_data = rx_packet.getBytes();
            
            // Extract nonce
            memcpy(ccm_ctx.nonce, packet_data, CCM_NONCE_SIZE);
            
            // Decrypt message from M2
            uint8_t decrypted[CCM_MAX_DATA_SIZE];
            uint16_t decrypted_len = 0;
            
            int result = microbit_ccm_decrypt(&ccm_ctx,
                                              packet_data + CCM_NONCE_SIZE,
                                              len - CCM_NONCE_SIZE,
                                              decrypted,
                                              &decrypted_len);
            
            if (result == 0 && decrypted_len > 0) {
                // Check message type
                uint8_t msg_type = decrypted[0];
                
                if (msg_type == MSG_TYPE_ACK) {
                    uBit.display.print("A");  // ACK received from M2
                    uBit.sleep(50);
                    uBit.display.clear();
                    
                    // Forward to PC1 (format: "ACK:timestamp\n")
                    ACKMessage* ack = (ACKMessage*)decrypted;
                    char ack_msg[32];
                    sprintf(ack_msg, "ACK:%lu\n", ack->timestamp);
                    uBit.serial.send(ack_msg);
                    
                } else if (msg_type == MSG_TYPE_ALERT) {
                    uBit.display.print("!");  // Alert received from M2
                    uBit.sleep(100);
                    uBit.display.clear();
                    
                    // Forward to PC1 (format: "ALERT:code\n")
                    AlertMessage* alert = (AlertMessage*)decrypted;
                    char alert_msg[32];
                    sprintf(alert_msg, "ALERT:%d\n", alert->alert_code);
                    uBit.serial.send(alert_msg);
                }
            }
        }
        
        // ===== 2. Check for GPS data from PC1 (serial) =====
        int c = uBit.serial.read(ASYNC);
        
        if (c != MICROBIT_NO_DATA) {
            // Accumulate 8 bytes of binary GPS data
            gps_buffer[gps_index++] = (uint8_t)c;
            
            if (gps_index >= 8) {
                // Flash R (received 8 bytes from PC)
                uBit.display.print("R");
                
                // Create GPS message with type
                GPSMessage gps_msg;
                gps_msg.msg_type = MSG_TYPE_GPS;
                
                // Copy binary GPS data (8 bytes: 4 lat + 4 lon)
                memcpy(&gps_msg.latitude, gps_buffer, 4);
                memcpy(&gps_msg.longitude, gps_buffer + 4, 4);
                
                // Prepare buffers
                uint8_t encrypted[CCM_MAX_DATA_SIZE + CCM_TAG_SIZE + CCM_NONCE_SIZE];
                uint16_t encrypted_len = 0;
                
                // Encrypt GPS message with AES-CCM
                int result = microbit_ccm_encrypt(&ccm_ctx,
                                                  (const uint8_t*)&gps_msg,
                                                  sizeof(GPSMessage),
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
                
                // Reset buffer for next GPS message
                gps_index = 0;
            }
        }
        
        uBit.sleep(1);
    }
    
    release_fiber();
}
