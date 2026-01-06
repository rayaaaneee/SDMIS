# Troubleshooting User Data Null Issue

## Problem
User data appears as `null` or all fields are `undefined` in the account page and other components, even though authentication is successful.

## Diagnostic Steps

### Step 1: Access the Debug Page
Navigate to `/auth/debug` in your browser after logging in to see a comprehensive view of:
- Auth Context status (isLoading, isAuthenticated, user)
- User data from useAuth() hook
- Keycloak instance state
- Parsed token claims
- Automated troubleshooting recommendations

### Step 2: Check Browser Console
Look for the debug logs with emoji markers:
- 🔍 **Inspect**: Debug information
- ✅ **Success**: Successful operations
- ❌ **Error**: Problems detected
- ⚠️ **Warning**: Potential issues
- ⏳ **Loading**: Operations in progress

Key logs to check:
```
🔍 Auth Debug - Authenticated: true/false
🔍 Auth Debug - Token parsed: {...}
🔍 Auth Debug - Setting user data: {...}
```

### Step 3: Verify Keycloak Token Claims

The most common cause of null user data is **missing token claims**. Check if the token includes:
- `preferred_username`
- `email`
- `name` (or `given_name` + `family_name`)

## Common Causes & Solutions

### 1. Token Missing User Claims ⚠️ MOST COMMON

**Symptom**: 
- `keycloak.authenticated === true`
- `keycloak.tokenParsed` exists
- But `keycloak.tokenParsed.preferred_username` is `undefined`

**Cause**: Keycloak client mappers not configured to include user attributes in token

**Solution**:
1. Open Keycloak Admin Console (http://localhost:8080)
2. Go to your realm (`sdmis-realm`)
3. Navigate to **Clients** → `sdmis-frontend`
4. Go to **Client scopes** tab
5. Click on the assigned scope (e.g., `sdmis-frontend-dedicated`)
6. Go to **Mappers** tab
7. Verify these mappers exist and are enabled:
   - **username**: Maps `username` → `preferred_username`
   - **email**: Maps `email` → `email`
   - **full name**: Maps `firstName lastName` → `name`
   - **given name**: Maps `firstName` → `given_name`
   - **family name**: Maps `lastName` → `family_name`

8. If mappers are missing, add them:
   - Click **Add mapper** → **By configuration**
   - Choose **User Property** or **User Attribute**
   - Configure mapper:
     ```
     Name: username
     Mapper Type: User Property
     Property: username
     Token Claim Name: preferred_username
     Claim JSON Type: String
     Add to ID token: ON
     Add to access token: ON
     Add to userinfo: ON
     ```

### 2. User Profile Not Complete

**Symptom**: 
- Token has `preferred_username` but missing `email` or `name`

**Cause**: User profile in Keycloak is incomplete

**Solution**:
1. Open Keycloak Admin Console
2. Go to **Users** → Find your user
3. Click **Attributes** tab
4. Verify these fields are filled:
   - Email
   - First Name
   - Last Name
5. Save changes
6. Log out and log back in

### 3. Timing Issue / Race Condition

**Symptom**: 
- Debug page shows user data correctly
- But account page shows null briefly before loading

**Cause**: Component renders before auth initialization completes

**Solution**: Already implemented with `isLoading` check:
```typescript
if (isLoading) {
    return <div>Loading...</div>;
}
```

### 4. Context Provider Not Wrapping App

**Symptom**: 
- `useAuth()` throws error or returns undefined
- No user data anywhere in app

**Cause**: Components not wrapped in `<AuthProvider>`

**Solution**: Verify in `app.tsx` or `main.tsx`:
```typescript
<AuthProvider>
    <Router />
</AuthProvider>
```

### 5. Keycloak Configuration Issue

**Symptom**: 
- Authentication fails entirely
- Console shows Keycloak init errors

**Cause**: Wrong Keycloak URL, realm, or client ID

**Solution**: Check `/client/src/auth/keycloak.ts`:
```typescript
const keycloak = new Keycloak({
    url: "http://localhost:8080",  // Verify Keycloak is running here
    realm: "sdmis-realm",           // Verify realm name is correct
    clientId: "sdmis-frontend",     // Verify client exists
});
```

## Quick Fixes

### Fix 1: Force Token Refresh
```typescript
import keycloak from "@/auth/keycloak";

// In your component or console
await keycloak.updateToken(-1);  // Force refresh
console.log(keycloak.tokenParsed);
```

### Fix 2: Manual Token Inspection
Open browser console and run:
```javascript
// Check if Keycloak is initialized
console.log("Authenticated:", keycloak.authenticated);

// Check token
console.log("Token:", keycloak.token);

// Check parsed token claims
console.log("Token Parsed:", keycloak.tokenParsed);

// Check specific claims
console.log("Username:", keycloak.tokenParsed?.preferred_username);
console.log("Email:", keycloak.tokenParsed?.email);
console.log("Name:", keycloak.tokenParsed?.name);
```

### Fix 3: Re-export and Re-import Realm

If mappers are completely missing:
1. Export realm configuration from working Keycloak instance
2. Import into your Keycloak
3. Or manually create all required mappers

## Verification Checklist

After applying fixes:
- [ ] Navigate to `/auth/debug`
- [ ] Verify `isAuthenticated` shows ✅ Yes
- [ ] Verify `user object` shows ✅ Exists
- [ ] Verify username, email, name are not "❌ undefined/null"
- [ ] Check Token Parsed section shows all claims
- [ ] Navigate to `/account` and verify profile displays correctly
- [ ] Check browser console for ✅ success logs, no ❌ error logs

## Expected Token Structure

A properly configured Keycloak token should include:

```json
{
  "exp": 1704567890,
  "iat": 1704567590,
  "jti": "...",
  "iss": "http://localhost:8080/realms/sdmis-realm",
  "sub": "user-id-here",
  "typ": "Bearer",
  "azp": "sdmis-frontend",
  "preferred_username": "john.doe",
  "email": "john.doe@example.com",
  "email_verified": true,
  "name": "John Doe",
  "given_name": "John",
  "family_name": "Doe"
}
```

## Still Having Issues?

1. **Check Keycloak logs**: `docker logs keycloak-container`
2. **Check network tab**: Look for token endpoint responses
3. **Restart Keycloak**: Sometimes mapper changes need restart
4. **Clear browser cache**: Old tokens might be cached
5. **Try incognito mode**: Rules out browser extension interference

## Contact Information

If the issue persists:
1. Share screenshot from `/auth/debug` page
2. Share relevant console logs (with emoji markers)
3. Share Keycloak client mapper configuration
4. Share token parsed JSON from debug page
