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

// Clé AES-128 partagée (16 bytes) - IDENTIQUE à M1
const uint8_t AES_SHARED_KEY[16] = {
    'L', 'Y', 'O', 'N', '_', 'P', 'O', 'M',
    'P', 'I', 'E', 'R', 'S', '_', '2', '6'
};

// Context CCM global
microbit_ccm_context_t ccm_ctx;

// Serial buffer for PC2
uint8_t serial_buffer[8];
int serial_index = 0;

// Button A event handler
void onButtonA(MicroBitEvent) {
    // Flash ! on display
    uBit.display.print("!");
    
    // Create ALERT message
    AlertMessage alert;
    alert.type = MSG_TYPE_ALERT;
    
    // Encrypt
    uint8_t encrypted[sizeof(AlertMessage) + CCM_TAG_SIZE + CCM_NONCE_SIZE];
    uint16_t encrypted_len = 0;
    
    int result = microbit_ccm_encrypt(&ccm_ctx,
                                      (const uint8_t*)&alert,
                                      sizeof(AlertMessage),
                                      encrypted + CCM_NONCE_SIZE,
                                      &encrypted_len);
    
    if (result == 0) {
        memcpy(encrypted, ccm_ctx.nonce, CCM_NONCE_SIZE);
        uBit.radio.datagram.send(encrypted, CCM_NONCE_SIZE + encrypted_len);
        uBit.sleep(100);
    }
    
    uBit.display.clear();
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
    
    // Register button A event
    uBit.messageBus.listen(MICROBIT_ID_BUTTON_A, MICROBIT_BUTTON_EVT_CLICK, onButtonA);
    
    uBit.display.scroll("M2-AES");
    uBit.display.clear();
    
    while (true) {
        // ===== RECEPTION FROM M1 (GPS encrypted) =====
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
            
            if (result == 0 && decrypted_len == sizeof(GPSMessage)) {
                GPSMessage* gps = (GPSMessage*)decrypted;
                
                if (gps->type == MSG_TYPE_GPS) {
                    // Valid GPS message
                    uBit.display.print("R");
                    
                    // Send binary GPS to PC2 (8 bytes: lat + lon)
                    uBit.serial.send((uint8_t*)&gps->latitude, 4);
                    uBit.serial.send((uint8_t*)&gps->longitude, 4);
                    
                    uBit.sleep(50);
                    
                    // Send ACK back to M1
                    ACKMessage ack;
                    ack.type = MSG_TYPE_ACK;
                    
                    uint8_t encrypted_ack[sizeof(ACKMessage) + CCM_TAG_SIZE + CCM_NONCE_SIZE];
                    uint16_t encrypted_ack_len = 0;
                    
                    int ack_result = microbit_ccm_encrypt(&ccm_ctx,
                                                          (const uint8_t*)&ack,
                                                          sizeof(ACKMessage),
                                                          encrypted_ack + CCM_NONCE_SIZE,
                                                          &encrypted_ack_len);
                    
                    if (ack_result == 0) {
                        memcpy(encrypted_ack, ccm_ctx.nonce, CCM_NONCE_SIZE);
                        uBit.radio.datagram.send(encrypted_ack, CCM_NONCE_SIZE + encrypted_ack_len);
                        
                        uBit.display.print("A");  // ACK sent
                        uBit.sleep(100);
                    }
                    
                    uBit.display.clear();
                }
            } else {
                // Authentication failed
                uBit.display.print("E");
                uBit.sleep(100);
                uBit.display.clear();
            }
        }
        
        uBit.sleep(10);
    }
    
    release_fiber();
}
