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

// Function to send text message back to M1
void sendTextMessage(uint8_t msg_type, const char* text_data) {
    TextMessage txt;
    txt.msg_type = msg_type;
    strncpy(txt.text_data, text_data, 19);
    txt.text_data[18] = '\0';
    
    uint8_t encrypted[CCM_NONCE_SIZE + sizeof(TextMessage) + CCM_TAG_SIZE];
    uint16_t encrypted_len = 0;
    
    int result = microbit_ccm_encrypt(&ccm_ctx,
                                      (const uint8_t*)&txt,
                                      sizeof(TextMessage),
                                      encrypted + CCM_NONCE_SIZE,
                                      &encrypted_len);
    
    if (result == 0) {
        // Prepend nonce
        memcpy(encrypted, ccm_ctx.nonce, CCM_NONCE_SIZE);
        uBit.radio.datagram.send(encrypted, CCM_NONCE_SIZE + encrypted_len);
        uBit.display.print("T");  // Text sent
        uBit.sleep(50);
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
    
    // Buffer for receiving text from PC2
    char text_input_buffer[20];  // Max 19 chars + \0
    int text_input_index = 0;
    
    while (true) {
        // Check button A for alert
        if (uBit.buttonA.isPressed()) {
            sendAlert(0x01);  // Alert code 0x01 = button pressed
            uBit.sleep(500);  // Debounce
        }
        
        // ===== 1. Check for text input from PC2 (serial) =====
        int c = uBit.serial.read(ASYNC);
        if (c != MICROBIT_NO_DATA) {
            char ch = (char)c;
            
            if (ch == '\n' || text_input_index >= 18) {
                if (text_input_index > 0) {
                    text_input_buffer[text_input_index] = '\0';
                    
                    // Determine message type from prefix
                    uint8_t msg_type = 0;
                    if (strncmp(text_input_buffer, "MIS", 3) == 0) {
                        msg_type = MSG_TYPE_MIS;
                    } else if (strncmp(text_input_buffer, "INF", 3) == 0) {
                        msg_type = MSG_TYPE_INF;
                    }
                    
                    if (msg_type != 0) {
                        sendTextMessage(msg_type, text_input_buffer);
                    }
                    
                    text_input_index = 0;
                }
            } else if (ch != '\r') {
                text_input_buffer[text_input_index++] = ch;
            }
        }
        
        // ===== 2. Receive encrypted messages from M1 (radio) =====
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
                uint8_t msg_type = decrypted[0];
                
                if (msg_type == MSG_TYPE_GPS) {
                    // Legacy binary GPS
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
                    
                } else if (msg_type == MSG_TYPE_POS) {
                    // Position message (binary)
                    POSMessage* pos = (POSMessage*)decrypted;
                    
                    // Flash R (received)
                    uBit.display.print("R");
                    
                    // Format and send to PC2 as text for display
                    // Convert floats to integers for sprintf (micro:bit doesn't support %f natively)
                    int lat_int = (int)pos->latitude;
                    int lat_dec = (int)((pos->latitude - lat_int) * 100000);
                    if (lat_dec < 0) lat_dec = -lat_dec;
                    
                    int lon_int = (int)pos->longitude;
                    int lon_dec = (int)((pos->longitude - lon_int) * 100000);
                    if (lon_dec < 0) lon_dec = -lon_dec;
                    
                    char msg[128];
                    int len = sprintf(msg, "POSITION|SEQ:%d|VEHICULE:%lu|LATITUDE:%d.%05d|LONGITUDE:%d.%05d\n", 
                            pos->sequence, (unsigned long)pos->vehicle_id, 
                            lat_int, lat_dec, lon_int, lon_dec);
                    uBit.serial.send((uint8_t*)msg, len);
                    
                    uBit.sleep(100);
                    uBit.display.clear();
                    
                    // Send ACK back to M1
                    sendACK(uBit.systemTime());
                    
                } else if (msg_type == MSG_TYPE_REQ) {
                    // Request message (binary)
                    REQMessage* req = (REQMessage*)decrypted;
                    
                    // Flash R (received)
                    uBit.display.print("R");
                    
                    // Map resource type to string
                    const char* res_str[] = {"EAU", "MEDECINS", "ECHELLE", "RENFORT"};
                    const char* res = (req->resource_type < 4) ? res_str[req->resource_type] : "INCONNU";
                    
                    // Format and send to PC2
                    char msg_req[128];
                    int len = sprintf(msg_req, "DEMANDE|SEQ:%d|VEHICULE:%d|RESSOURCE:%s|QUANTITE:%d\n", 
                            req->sequence, req->vehicle_id, res, req->quantity);
                    uBit.serial.send((uint8_t*)msg_req, len);
                    
                    uBit.sleep(100);
                    uBit.display.clear();
                    
                    // Send ACK back to M1
                    sendACK(uBit.systemTime());
                    
                } else if (msg_type == MSG_TYPE_STA) {
                    // Status message (binary)
                    STAMessage* sta = (STAMessage*)decrypted;
                    
                    // Flash R (received)
                    uBit.display.print("R");
                    
                    // Map status to string
                    const char* status_str[] = {"DISPONIBLE", "INTERVENTION", "HOPITAL", "CASERNE"};
                    const char* status = (sta->status < 4) ? status_str[sta->status] : "INCONNU";
                    
                    // Format and send to PC2
                    char msg_sta[128];
                    int len = sprintf(msg_sta, "STATUT|SEQ:%d|VEHICULE:%d|ETAT:%s|INFO:%d\n", 
                            sta->sequence, sta->vehicle_id, status, sta->info);
                    uBit.serial.send((uint8_t*)msg_sta, len);
                    
                    uBit.sleep(100);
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
