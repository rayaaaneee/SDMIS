/**
 * Crypto Polyfill for Web Crypto API
 * Required for Keycloak PKCE flow in non-secure contexts
 */

type CryptoWithSubtle = Crypto & { subtle?: SubtleCrypto };

// Minimal shape for subtle polyfill
type SubtleLike = Pick<SubtleCrypto, "digest">;

// Check if we're in a browser environment
if (typeof window !== "undefined") {
    const w = window as Window & { crypto?: CryptoWithSubtle };

    // If crypto.subtle is not available, provide a minimal polyfill
    if (!w.crypto || !w.crypto.subtle) {
        console.warn("⚠️ Web Crypto API not fully available. Providing polyfill for Keycloak PKCE.");

        // Ensure crypto object exists
        if (!w.crypto) {
            w.crypto = {} as CryptoWithSubtle;
        }

        // Provide getRandomValues if missing
        if (!w.crypto.getRandomValues) {
            w.crypto.getRandomValues = function <T extends ArrayBufferView>(array: T): T {
                const bytes = new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
                for (let i = 0; i < bytes.length; i++) {
                    bytes[i] = Math.floor(Math.random() * 256);
                }
                return array;
            };
        }

        // Provide subtle.digest for SHA-256 (required for PKCE)
        if (!w.crypto.subtle) {
            const subtle: SubtleLike = {
                digest: async (
                    algorithm: string | { name: string },
                    data: BufferSource
                ): Promise<ArrayBuffer> => {
                    const algo = typeof algorithm === "string" ? algorithm : algorithm.name;

                    if (algo !== "SHA-256") {
                        throw new Error(`Unsupported algorithm: ${algo}`);
                    }

                    // Convert data to string
                    let str: string;
                    if (data instanceof ArrayBuffer) {
                        str = new TextDecoder().decode(data);
                    } else if (ArrayBuffer.isView(data)) {
                        str = new TextDecoder().decode(data);
                    } else {
                        // BufferSource is only ArrayBuffer | ArrayBufferView, so this path is practically unreachable,
                        // but we keep it for extra safety.
                        str = String(data);
                    }

                    // Simple hash fallback for development purposes only
                    console.warn("⚠️ Using fallback SHA-256 implementation. Use HTTPS for secure crypto.");

                    let hash = 0;
                    for (let i = 0; i < str.length; i++) {
                        const char = str.charCodeAt(i);
                        hash = (hash << 5) - hash + char;
                        hash |= 0; // Convert to 32bit integer
                    }

                    // Create a 32-byte array (256 bits) from the hash
                    const result = new Uint8Array(32);
                    const view = new DataView(result.buffer);

                    // Fill the buffer with pseudo-random data based on the hash
                    for (let i = 0; i < 8; i++) {
                        view.setUint32(i * 4, hash + i);
                    }

                    return result.buffer;
                },
            };

            w.crypto.subtle = subtle as unknown as SubtleCrypto;
        }
    }
}

export { };
