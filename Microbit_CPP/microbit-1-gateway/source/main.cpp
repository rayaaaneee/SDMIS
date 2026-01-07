#include "MicroBit.h"

// Include TinyAES library
extern "C" {
    #include "microbit_aes_ccm.h"
}

MicroBit uBit;

// ===== PROTOCOL BIDIRECTIONNEL GPS BINAIRE =====

// Message types
#define MSG_TYPE_GPS   0x01
#define MSG_TYPE_ACK   0x02
#define MSG_TYPE_ALERT 0x03

// GPS message structure (9 bytes total)
struct GPSMessage {
    uint8_t type;      // MSG_TYPE_GPS
    float latitude;    // 4 bytes
    float longitude;   // 4 bytes
} __attribute__((packed));

// ACK message structure (1 byte)
struct ACKMessage {
    uint8_t type;      // MSG_TYPE_ACK
} __attribute__((packed));

// Alert message structure (1 byte)
struct AlertMessage {
    uint8_t type;      // MSG_TYPE_ALERT
} __attribute__((packed));

// Clé AES-128 partagée (16 bytes)
const uint8_t AES_SHARED_KEY[16] = {
    'L', 'Y', 'O', 'N', '_', 'P', 'O', 'M',
    'P', 'I', 'E', 'R', 'S', '_', '2', '6'
};

// Context CCM global
microbit_ccm_context_t ccm_ctx;

// Binary buffer for GPS data (8 bytes: 4 lat + 4 lon)
uint8_t binary_buffer[8];
int binary_index = 0;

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
    
    while (true) {
        // ===== RECEPTION FROM PC1 (GPS binary) =====
        int c = uBit.serial.read(ASYNC);
        
        if (c != MICROBIT_NO_DATA) {
            binary_buffer[binary_index++] = (uint8_t)c;
            
            // When we have 8 bytes (GPS coordinates)
            if (binary_index == 8) {
                // Flash R (received from PC)
                uBit.display.print("R");
                
                // Create GPS message
                GPSMessage gps_msg;
                gps_msg.type = MSG_TYPE_GPS;
                memcpy(&gps_msg.latitude, binary_buffer, 4);
                memcpy(&gps_msg.longitude, binary_buffer + 4, 4);
                
                // Prepare encryption buffers
                uint8_t encrypted[sizeof(GPSMessage) + CCM_TAG_SIZE + CCM_NONCE_SIZE];
                uint16_t encrypted_len = 0;
                
                // Encrypt with AES-CCM
                int result = microbit_ccm_encrypt(&ccm_ctx,
                                                  (const uint8_t*)&gps_msg,
                                                  sizeof(GPSMessage),
                                                  encrypted + CCM_NONCE_SIZE,
                                                  &encrypted_len);
                
                if (result == 0) {
                    // Prepend nonce to packet
                    memcpy(encrypted, ccm_ctx.nonce, CCM_NONCE_SIZE);
                    
                    // Send via radio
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
                
                binary_index = 0;
            }
        }
        
        // ===== RECEPTION FROM M2 (ACK or ALERT) =====
        PacketBuffer packet = uBit.radio.datagram.recv();
        
        if (packet.length() > CCM_NONCE_SIZE) {
            const uint8_t* packet_data = packet.getBytes();
            
            // Extract nonce
            memcpy(ccm_ctx.nonce, packet_data, CCM_NONCE_SIZE);
            
            // Decrypt
            uint8_t decrypted[CCM_MAX_DATA_SIZE];
            uint16_t decrypted_len = 0;
            
            int result = microbit_ccm_decrypt(&ccm_ctx,
                                              packet_data + CCM_NONCE_SIZE,
                                              packet.length() - CCM_NONCE_SIZE,
                                              decrypted,
                                              &decrypted_len);
            
            if (result == 0 && decrypted_len > 0) {
                uint8_t msg_type = decrypted[0];
                
                if (msg_type == MSG_TYPE_ACK) {
                    // ACK received from M2
                    uBit.display.print("A");
                    uBit.serial.send("ACK\r\n");
                    uBit.sleep(100);
                    uBit.display.clear();
                }
                else if (msg_type == MSG_TYPE_ALERT) {
                    // ALERT received from M2
                    uBit.display.print("!");
                    uBit.serial.send("ALERT\r\n");
                    uBit.sleep(100);
                    uBit.display.clear();
                }
            }
        }
        
        uBit.sleep(1);
    }
    
    release_fiber();
}
