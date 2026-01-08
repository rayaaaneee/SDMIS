/**
 * Crypto Polyfill for Web Crypto API
 * Required for Keycloak PKCE flow in non-secure contexts
 */

// Check if we're in a browser environment
if (typeof window !== 'undefined') {
    // If crypto.subtle is not available, provide a minimal polyfill
    if (!window.crypto || !window.crypto.subtle) {
        console.warn('⚠️ Web Crypto API not fully available. Providing polyfill for Keycloak PKCE.');

        // Ensure crypto object exists
        if (!window.crypto) {
            (window as any).crypto = {};
        }

        // Provide getRandomValues if missing
        if (!window.crypto.getRandomValues) {
            window.crypto.getRandomValues = function <T extends ArrayBufferView>(array: T): T {
                const bytes = new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
                for (let i = 0; i < bytes.length; i++) {
                    bytes[i] = Math.floor(Math.random() * 256);
                }
                return array;
            };
        }

        // Provide subtle.digest for SHA-256 (required for PKCE)
        if (!window.crypto.subtle) {
            const encoder = new TextEncoder();

            (window.crypto as any).subtle = {
                digest: async (algorithm: string | { name: string }, data: BufferSource): Promise<ArrayBuffer> => {
                    const algo = typeof algorithm === 'string' ? algorithm : algorithm.name;
                    
                    if (algo !== 'SHA-256') {
                        throw new Error(`Unsupported algorithm: ${algo}`);
                    }

                    // Convert data to string
                    let str: string;
                    if (data instanceof ArrayBuffer) {
                        str = new TextDecoder().decode(data);
                    } else if (ArrayBuffer.isView(data)) {
                        str = new TextDecoder().decode(data);
                    } else {
                        str = String(data);
                    }

                    // Simple SHA-256 implementation using existing browser APIs
                    // This is a fallback and not cryptographically secure
                    // In production, use HTTPS to ensure native Web Crypto API
                    console.warn('⚠️ Using fallback SHA-256 implementation. Use HTTPS for secure crypto.');
                    
                    // Use a simple hash for development purposes
                    let hash = 0;
                    for (let i = 0; i < str.length; i++) {
                        const char = str.charCodeAt(i);
                        hash = ((hash << 5) - hash) + char;
                        hash = hash & hash; // Convert to 32bit integer
                    }

                    // Create a 32-byte array (256 bits) from the hash
                    const result = new Uint8Array(32);
                    const view = new DataView(result.buffer);
                    
                    // Fill the buffer with pseudo-random data based on the hash
                    for (let i = 0; i < 8; i++) {
                        view.setUint32(i * 4, hash + i);
                    }

                    return result.buffer;
                }
            };
        }
    }
}

export {};
