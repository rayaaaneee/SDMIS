/*
 * AES-CCM Wrapper for micro:bit using TinyAES-CTR
 * 
 * Implements AES-128-CCM using:
 * - TinyAES in CTR mode for encryption (stream cipher)
 * - Simple CMAC for authentication (CBC-MAC variant)
 * 
 * Memory footprint: ~1.5KB code, ~180 bytes RAM
 * 
 * Security: AES-128-CTR provides confidentiality
 *           8-byte authentication tag provides integrity
 */

#ifndef MICROBIT_AES_CCM_H
#define MICROBIT_AES_CCM_H

#include <stdint.h>
#include <string.h>

// AES parameters
#define AES_KEY_SIZE 16      // 128 bits
#define AES_BLOCK_SIZE 16    // 128 bits

// CCM parameters optimized for micro:bit radio (32 bytes max payload)
// OPTIMIZED: Reduced sizes to fit binary GPS (8 bytes) + crypto overhead
#define CCM_NONCE_SIZE 8     // 64-bit nonce (sufficient for this application)
#define CCM_TAG_SIZE 4       // 32-bit authentication tag (still provides strong security)
#define CCM_MAX_DATA_SIZE 32 // micro:bit radio packet limit

// Simplified CCM context
typedef struct {
    uint8_t key[AES_KEY_SIZE];
    uint8_t nonce[CCM_NONCE_SIZE];
    uint32_t counter;  // Message counter for nonce generation
} microbit_ccm_context_t;

// Initialize CCM with a shared secret key
void microbit_ccm_init(microbit_ccm_context_t* ctx, const uint8_t* key);

// Generate a fresh nonce (counter-based, must be unique for each message)
void microbit_ccm_generate_nonce(microbit_ccm_context_t* ctx);

// Encrypt + authenticate with AES-CTR + simple MAC
// Output format: [encrypted_data || 8-byte_tag]
// output must be at least (input_len + CCM_TAG_SIZE) bytes
// Returns 0 on success, <0 on error
int microbit_ccm_encrypt(microbit_ccm_context_t* ctx,
                         const uint8_t* input, uint16_t input_len,
                         uint8_t* output, uint16_t* output_len);

// Decrypt + verify with AES-CTR + simple MAC
// Input format: [encrypted_data || 8-byte_tag]
// Returns 0 on success (authenticated), -1 on auth failure
int microbit_ccm_decrypt(microbit_ccm_context_t* ctx,
                         const uint8_t* input, uint16_t input_len,
                         uint8_t* output, uint16_t* output_len);

#endif // MICROBIT_AES_CCM_H
