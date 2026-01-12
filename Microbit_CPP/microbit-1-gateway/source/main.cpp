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
    
    // Buffers for receiving binary data from PC1
    uint8_t gps_buffer[8];  // Legacy binary GPS data (4 lat + 4 lon)
    int gps_index = 0;
    
    uint8_t binary_buffer[20];  // Binary protocol buffer (max 16 bytes with padding)
    int binary_index = 0;
    uint8_t expected_size = 0;  // Expected message size based on type
    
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
                    int len = sprintf(ack_msg, "ACK:%lu\n", ack->timestamp);
                    uBit.serial.send((uint8_t*)ack_msg, len);
                    
                } else if (msg_type == MSG_TYPE_ALERT) {
                    uBit.display.print("!");  // Alert received from M2
                    uBit.sleep(100);
                    uBit.display.clear();
                    
                    // Forward to PC1 (format: "ALERT:code\n")
                    AlertMessage* alert = (AlertMessage*)decrypted;
                    char alert_msg[32];
                    int len = sprintf(alert_msg, "ALERT:%d\n", alert->alert_code);
                    uBit.serial.send((uint8_t*)alert_msg, len);
                    
                } else if (msg_type == MSG_TYPE_MIS || msg_type == MSG_TYPE_INF) {
                    // New text protocol messages from M2
                    uBit.display.print("M");  // Mission/Info received
                    uBit.sleep(50);
                    uBit.display.clear();
                    
                    // Forward text message to PC1
                    TextMessage* txt = (TextMessage*)decrypted;
                    uBit.serial.send((uint8_t*)txt->text_data, strlen(txt->text_data));
                    uBit.serial.send("\n");
                }
            }
        }
        
        // ===== 2. Check for data from PC1 (serial) =====
        int c = uBit.serial.read(ASYNC);
        
        if (c != MICROBIT_NO_DATA) {
            uint8_t byte = (uint8_t)c;
            
            // Detect message type by first byte
            if (binary_index == 0) {
                binary_buffer[binary_index++] = byte;
                
                // Determine expected message size
                switch (byte) {
                    case MSG_TYPE_GPS:
                        expected_size = sizeof(GPSMessage);
                        break;
                    case MSG_TYPE_POS:
                        expected_size = sizeof(POSMessage);
                        break;
                    case MSG_TYPE_REQ:
                        expected_size = sizeof(REQMessage);
                        break;
                    case MSG_TYPE_STA:
                        expected_size = sizeof(STAMessage);
                        break;
                    default:
                        binary_index = 0;  // Unknown type, reset
                        break;
                }
            } else if (binary_index > 0 && binary_index < expected_size) {
                // Accumulate binary data
                binary_buffer[binary_index++] = byte;
                
                if (binary_index >= expected_size) {
                    // Complete message received
                    uBit.display.print("R");
                    
                    // Encrypt and send
                    uint8_t encrypted[CCM_MAX_DATA_SIZE + CCM_TAG_SIZE + CCM_NONCE_SIZE];
                    uint16_t encrypted_len = 0;
                    
                    int result = microbit_ccm_encrypt(&ccm_ctx,
                                                      binary_buffer,
                                                      expected_size,
                                                      encrypted + CCM_NONCE_SIZE,
                                                      &encrypted_len);
                    
                    if (result == 0) {
                        memcpy(encrypted, ccm_ctx.nonce, CCM_NONCE_SIZE);
                        uBit.radio.datagram.send(encrypted, CCM_NONCE_SIZE + encrypted_len);
                        
                        uBit.sleep(50);
                        uBit.display.print("T");  // Transmitted
                        uBit.sleep(50);
                        uBit.display.clear();
                    } else {
                        uBit.display.print("E");
                        uBit.sleep(200);
                        uBit.display.clear();
                    }
                    
                    // Reset for next message
                    binary_index = 0;
                    expected_size = 0;
                }
            }
        }
        
        uBit.sleep(1);
    }
    
    release_fiber();
}
