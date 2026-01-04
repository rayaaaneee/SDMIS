/*
 * AES-CCM Implementation for micro:bit
 * Uses TinyAES-CTR for encryption + simple MAC for authentication
 */

#include "microbit_aes_ccm.h"
#include "aes.h"

// Initialize CCM context with key
void microbit_ccm_init(microbit_ccm_context_t* ctx, const uint8_t* key) {
    memcpy(ctx->key, key, AES_KEY_SIZE);
    memset(ctx->nonce, 0, CCM_NONCE_SIZE);
    ctx->counter = 0;
}

// Generate fresh nonce (counter-based)
void microbit_ccm_generate_nonce(microbit_ccm_context_t* ctx) {
    ctx->counter++;
    
    // Fill nonce: [device_id:4 bytes][timestamp:4 bytes][counter:4 bytes]
    // For simplicity: use counter in big-endian
    ctx->nonce[0] = 'M';  // Device marker
    ctx->nonce[1] = 'B';
    ctx->nonce[2] = 'G';
    ctx->nonce[3] = 'P';
    
    // Counter (8 bytes) in big-endian
    uint32_t cnt = ctx->counter;
    for (int i = 11; i >= 4; i--) {
        ctx->nonce[i] = cnt & 0xFF;
        cnt >>= 8;
    }
}

// Simple MAC: XOR of AES-encrypted blocks (simplified CMAC)
// More secure than plain XOR checksum, lightweight
static void compute_mac(const uint8_t* key, const uint8_t* data, uint16_t data_len, uint8_t* mac) {
    struct AES_ctx aes_ctx;
    uint8_t block[AES_BLOCK_SIZE];
    uint8_t mac_state[AES_BLOCK_SIZE];
    
    // Initialize MAC state to zeros
    memset(mac_state, 0, AES_BLOCK_SIZE);
    
    // Initialize AES context
    AES_init_ctx(&aes_ctx, key);
    
    // Process data in blocks
    uint16_t remaining = data_len;
    uint16_t offset = 0;
    
    while (remaining > 0) {
        // Prepare block
        uint16_t block_len = (remaining >= AES_BLOCK_SIZE) ? AES_BLOCK_SIZE : remaining;
        memset(block, 0, AES_BLOCK_SIZE);
        memcpy(block, data + offset, block_len);
        
        // XOR with previous MAC state (CBC-MAC style)
        for (int i = 0; i < AES_BLOCK_SIZE; i++) {
            block[i] ^= mac_state[i];
        }
        
        // Encrypt block
        AES_ECB_encrypt(&aes_ctx, block);
        
        // Update MAC state
        memcpy(mac_state, block, AES_BLOCK_SIZE);
        
        offset += block_len;
        remaining -= block_len;
    }
    
    // Return first CCM_TAG_SIZE bytes as MAC
    memcpy(mac, mac_state, CCM_TAG_SIZE);
}

// Encrypt with AES-CTR + MAC
int microbit_ccm_encrypt(microbit_ccm_context_t* ctx,
                         const uint8_t* input, uint16_t input_len,
                         uint8_t* output, uint16_t* output_len) {
    
    if (input_len > CCM_MAX_DATA_SIZE) {
        return -1;  // Data too large
    }
    
    // Generate fresh nonce
    microbit_ccm_generate_nonce(ctx);
    
    // Prepare IV for CTR mode: [nonce || counter]
    uint8_t iv[AES_BLOCK_SIZE];
    memcpy(iv, ctx->nonce, CCM_NONCE_SIZE);
    memset(iv + CCM_NONCE_SIZE, 0, AES_BLOCK_SIZE - CCM_NONCE_SIZE);
    
    // Initialize AES-CTR
    struct AES_ctx aes_ctx;
    AES_init_ctx_iv(&aes_ctx, ctx->key, iv);
    
    // Copy plaintext to output (will be encrypted in-place)
    memcpy(output, input, input_len);
    
    // Encrypt with AES-CTR
    AES_CTR_xcrypt_buffer(&aes_ctx, output, input_len);
    
    // Compute MAC over [nonce || ciphertext]
    // This ensures nonce uniqueness is authenticated
    uint8_t mac_input[CCM_NONCE_SIZE + CCM_MAX_DATA_SIZE];
    memcpy(mac_input, ctx->nonce, CCM_NONCE_SIZE);
    memcpy(mac_input + CCM_NONCE_SIZE, output, input_len);
    
    uint8_t mac[CCM_TAG_SIZE];
    compute_mac(ctx->key, mac_input, CCM_NONCE_SIZE + input_len, mac);
    
    // Append MAC to output
    memcpy(output + input_len, mac, CCM_TAG_SIZE);
    
    *output_len = input_len + CCM_TAG_SIZE;
    
    return 0;  // Success
}

// Decrypt with AES-CTR + verify MAC
int microbit_ccm_decrypt(microbit_ccm_context_t* ctx,
                         const uint8_t* input, uint16_t input_len,
                         uint8_t* output, uint16_t* output_len) {
    
    if (input_len < CCM_TAG_SIZE) {
        return -1;  // Input too short
    }
    
    uint16_t ciphertext_len = input_len - CCM_TAG_SIZE;
    
    if (ciphertext_len > CCM_MAX_DATA_SIZE) {
        return -2;  // Data too large
    }
    
    // Increment counter to match sender
    microbit_ccm_generate_nonce(ctx);
    
    // Extract MAC from input
    uint8_t received_mac[CCM_TAG_SIZE];
    memcpy(received_mac, input + ciphertext_len, CCM_TAG_SIZE);
    
    // Compute expected MAC over [nonce || ciphertext]
    uint8_t mac_input[CCM_NONCE_SIZE + CCM_MAX_DATA_SIZE];
    memcpy(mac_input, ctx->nonce, CCM_NONCE_SIZE);
    memcpy(mac_input + CCM_NONCE_SIZE, input, ciphertext_len);
    
    uint8_t computed_mac[CCM_TAG_SIZE];
    compute_mac(ctx->key, mac_input, CCM_NONCE_SIZE + ciphertext_len, computed_mac);
    
    // Verify MAC (constant-time comparison to prevent timing attacks)
    uint8_t mac_diff = 0;
    for (int i = 0; i < CCM_TAG_SIZE; i++) {
        mac_diff |= (received_mac[i] ^ computed_mac[i]);
    }
    
    if (mac_diff != 0) {
        return -3;  // Authentication failed!
    }
    
    // MAC valid - proceed with decryption
    
    // Prepare IV for CTR mode
    uint8_t iv[AES_BLOCK_SIZE];
    memcpy(iv, ctx->nonce, CCM_NONCE_SIZE);
    memset(iv + CCM_NONCE_SIZE, 0, AES_BLOCK_SIZE - CCM_NONCE_SIZE);
    
    // Initialize AES-CTR
    struct AES_ctx aes_ctx;
    AES_init_ctx_iv(&aes_ctx, ctx->key, iv);
    
    // Copy ciphertext to output (will be decrypted in-place)
    memcpy(output, input, ciphertext_len);
    
    // Decrypt with AES-CTR (same operation as encryption)
    AES_CTR_xcrypt_buffer(&aes_ctx, output, ciphertext_len);
    
    *output_len = ciphertext_len;
    
    return 0;  // Success - authenticated and decrypted
}
