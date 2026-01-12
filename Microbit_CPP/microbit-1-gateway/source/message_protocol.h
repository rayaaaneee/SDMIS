/*
 * Message Protocol for Bidirectional Communication
 * M1 (Gateway) <-> M2 (Receiver)
 * 
 * All messages are encrypted with AES-128-CCM
 * 
 * Message Types:
 * - M1 -> M2: POS (Position GPS), REQ (Demande Renfort), STA (Changement Statut)
 * - M2 -> M1: MIS (Affectation Mission), INF (Info Renfort/Global)
 * - Legacy: GPS (binary), ACK, ALERT
 */

#ifndef MESSAGE_PROTOCOL_H
#define MESSAGE_PROTOCOL_H

#include <stdint.h>

// ===== MESSAGE TYPES =====

// Legacy binary messages (backward compatibility)
#define MSG_TYPE_GPS   0x01  // GPS position (PC1->M1->M2->PC2) - DEPRECATED
#define MSG_TYPE_ACK   0x02  // Acknowledgment (M2->M1->PC1)
#define MSG_TYPE_ALERT 0x03  // Emergency alert (M2->M1->PC1)

// New text protocol messages
#define MSG_TYPE_POS   0x10  // Position GPS (M1->M2) Format: POS|SEQ|VID|LAT|LON
#define MSG_TYPE_REQ   0x11  // Demande Renfort (M1->M2) Format: REQ|SEQ|VID|TYPE|QTE
#define MSG_TYPE_STA   0x12  // Changement Statut (M1->M2) Format: STA|SEQ|VID|STAT|INFO
#define MSG_TYPE_MIS   0x20  // Affectation Mission (M2->M1) Format: MIS|SEQ|VID|TYPE|LAT|LON
#define MSG_TYPE_INF   0x21  // Info Renfort/Global (M2->M1) Format: INF|SEQ|VID|CODE|VAL

// ===== LEGACY BINARY MESSAGE STRUCTURES =====

// GPS Message (9 bytes) - DEPRECATED, use MSG_TYPE_POS instead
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

// ===== NEW BINARY PROTOCOL STRUCTURES (OPTIMIZED) =====

// Position Message (16 bytes with padding) - Binary format for GPS coordinates
// 1 type + 1 pad + 2 seq + 4 lat + 4 lon + 4 vehicle_id = 16 bytes
// With encryption: 16 + 8 (nonce) + 4 (tag) = 28 bytes
typedef struct __attribute__((packed)) {
    uint8_t msg_type;         // MSG_TYPE_POS
    uint8_t padding1;         // Padding for alignment
    uint16_t sequence;        // Sequence number
    float latitude;           // 4 bytes (aligned on 4-byte boundary)
    float longitude;          // 4 bytes
    uint32_t vehicle_id;      // Vehicle ID (changed to uint32_t for alignment)
} POSMessage;

// Request Message (10 bytes) - Request for resources
// 1 type + 2 seq + 2 vehicle_id + 1 resource_type + 2 quantity + 2 padding = 10 bytes
// With encryption: 10 + 8 (nonce) + 4 (tag) = 22 bytes
typedef struct __attribute__((packed)) {
    uint8_t msg_type;         // MSG_TYPE_REQ
    uint16_t sequence;        // Sequence number
    uint16_t vehicle_id;      // Vehicle ID (0-65535)
    uint8_t resource_type;    // 0=EAU, 1=MED, 2=ECH, 3=REN
    uint16_t quantity;        // Quantity requested
    uint16_t padding;         // Padding for alignment
} REQMessage;

// Status Message (8 bytes) - Status change
// 1 type + 2 seq + 2 vehicle_id + 1 status + 1 info + 1 padding = 8 bytes
// With encryption: 8 + 8 (nonce) + 4 (tag) = 20 bytes
typedef struct __attribute__((packed)) {
    uint8_t msg_type;         // MSG_TYPE_STA
    uint16_t sequence;        // Sequence number
    uint16_t vehicle_id;      // Vehicle ID (0-65535)
    uint8_t status;           // 0=DIS, 1=INT, 2=HOS, 3=CAS
    uint8_t info;             // Additional info code
    uint8_t padding;          // Padding for alignment
} STAMessage;

// Text Message (max 20 bytes: 1 type + 19 text) - DEPRECATED, use binary structures
// With encryption: 20 + 8 (nonce) + 4 (tag) = 32 bytes (fits in radio packet)
typedef struct __attribute__((packed)) {
    uint8_t msg_type;         // MSG_TYPE_POS, MSG_TYPE_REQ, etc.
    char text_data[19];       // Null-terminated text string (max 18 chars + \0)
} TextMessage;

// ===== PROTOCOL CONSTANTS =====

// Resource Types for REQ messages
#define RES_EAU  "EAU"  // Eau
#define RES_MED  "MED"  // Médecin
#define RES_ECH  "ECH"  // Echelle
#define RES_REN  "REN"  // Renfort Humain

// Status Codes for STA messages
#define STAT_DIS "DIS"  // Disponible
#define STAT_INT "INT"  // En intervention
#define STAT_HOS "HOS"  // Départ Hôpital
#define STAT_CAS "CAS"  // Retour Caserne

// Incident Types for MIS messages
#define INC_FEU_MAISON   "FEU_MAISON"
#define INC_FEU_VOITURE  "FEU_VOITURE"
#define INC_ACCIDENT     "ACCIDENT"
#define INC_INONDATION   "INONDATION"

// Info Codes for INF messages
#define INFO_ETA_RENFORT "ETA_RENFORT"
#define INFO_RESSOURCE   "RESSOURCE"
#define INFO_METEO       "METEO"

#endif // MESSAGE_PROTOCOL_H
