# Keycloak Web Crypto API Fix

## Problem

Keycloak initialization was failing with the error:
```
Error: Web Crypto API is not available.
at createUUID (keycloak.js:1615:11)
```

This error occurs when:
1. Running the app over HTTP (not HTTPS) in certain browsers
2. The Web Crypto API is not fully implemented in the browser
3. PKCE (Proof Key for Code Exchange) requires `crypto.subtle.digest()` which may not be available

## Solution Implemented

### 1. Created Crypto Polyfill (`client/src/lib/crypto-polyfill.ts`)

A comprehensive polyfill that provides:
- `crypto.getRandomValues()` for generating random bytes
- `crypto.subtle.digest()` for SHA-256 hashing (required for PKCE)
- Fallback implementations for non-secure contexts

**⚠️ Note:** The polyfill is for development purposes. In production, always use HTTPS to ensure native Web Crypto API is available for proper security.

### 2. Updated Keycloak Configuration (`client/src/auth/keycloak.ts`)

- Import crypto polyfill before Keycloak initialization
- Detect Web Crypto API availability
- Conditionally enable PKCE based on crypto availability:
  - If crypto API available: Use `pkceMethod: "S256"`
  - If crypto API not available: Disable PKCE (`pkceMethod: undefined`)
- Added debug logging to track initialization status

### 3. Key Changes

```typescript
// Import polyfill first
import "@/lib/crypto-polyfill";

// Detect crypto availability
const hasCrypto = typeof window !== 'undefined' && 
                 window.crypto && 
                 window.crypto.subtle && 
                 typeof window.crypto.subtle.digest === 'function';

// Conditional PKCE
keycloak.init({
    onLoad: "check-sso",
    pkceMethod: hasCrypto ? "S256" : undefined,
    checkLoginIframe: false,
    enableLogging: true,
})
```

## Testing

1. **Development (HTTP)**: The polyfill will be used if Web Crypto API is not available
2. **Production (HTTPS)**: Native Web Crypto API will be used
3. **Fallback**: If crypto is completely unavailable, PKCE will be disabled (less secure but functional)

## Security Considerations

- **Development**: Polyfill provides basic functionality but is NOT cryptographically secure
- **Production**: Must use HTTPS to ensure proper Web Crypto API availability
- **PKCE**: Recommended for public clients, but optional - disabling it reduces security but allows functionality
- **Keycloak Configuration**: The `sdmis-frontend` client is configured as a `publicClient: true` which allows operation without PKCE in dev environments

## Recommendations

1. Use HTTPS in production
2. Test authentication flow in both HTTP (dev) and HTTPS (staging/prod) environments
3. Monitor console for crypto availability warnings
4. Consider configuring Keycloak to require PKCE in production

## Files Modified

- `client/src/lib/crypto-polyfill.ts` (new)
- `client/src/auth/keycloak.ts` (updated)

## Console Output

When crypto API is available:
```
🔐 Web Crypto API available: true
✅ Keycloak initialized successfully, authenticated: true/false
```

When crypto API is not available:
```
⚠️ Web Crypto API not fully available. Providing polyfill for Keycloak PKCE.
🔐 Web Crypto API available: false
✅ Keycloak initialized successfully, authenticated: true/false
```
