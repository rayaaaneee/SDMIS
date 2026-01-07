/*
 * Message Protocol for Bidirectional Communication
 * M1 (Gateway) <-> M2 (Receiver)
 * 
 * All messages are encrypted with AES-128-CCM
 */

#ifndef MESSAGE_PROTOCOL_H
#define MESSAGE_PROTOCOL_H

#include <stdint.h>

// Message types
#define MSG_TYPE_GPS   0x01  // GPS position (PC1->M1->M2->PC2)
#define MSG_TYPE_ACK   0x02  // Acknowledgment (M2->M1->PC1)
#define MSG_TYPE_ALERT 0x03  // Emergency alert (M2->M1->PC1)

// Message structures (all little-endian)

// GPS Message (9 bytes)
typedef struct __attribute__((packed)) {
    uint8_t msg_type;    // MSG_TYPE_GPS
    float latitude;      // 4 bytes
    float longitude;     // 4 bytes
} GPSMessage;

// ACK Message (5 bytes)
typedef struct __attribute__((packed)) {
    uint8_t msg_type;    // MSG_TYPE_ACK
    uint32_t timestamp;  // 4 bytes - message timestamp
} ACKMessage;

// Alert Message (2 bytes)
typedef struct __attribute__((packed)) {
    uint8_t msg_type;    // MSG_TYPE_ALERT
    uint8_t alert_code;  // Alert type (0x01=button pressed, 0x02=low battery, etc.)
} AlertMessage;

#endif // MESSAGE_PROTOCOL_H
