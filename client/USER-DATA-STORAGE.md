# User Data Storage Guide

## Overview

User data is automatically stored and managed through the React Context API after signin/signup. The data is extracted from the Keycloak JWT token and made available throughout the application.

## How It Works

### 1. Storage Mechanism

User data is stored in the `AuthProvider` component (`/client/src/contexts/auth/auth-provider.tsx`):

```typescript
const [user, setUser] = useState<{
    username?: string;
    email?: string;
    name?: string;
} | null>(null);
```

### 2. Data Population

When a user authenticates via Keycloak, the user data is automatically extracted from the JWT token:

```typescript
if (authenticated && keycloak.tokenParsed) {
    setUser({
        username: keycloak.tokenParsed.preferred_username,
        email: keycloak.tokenParsed.email,
        name: keycloak.tokenParsed.name,
    });
}
```

### 3. Accessing User Data

In any component, import and use the `useAuth` hook:

```typescript
import { useAuth } from "@/hooks/use-auth";

function MyComponent() {
    const { user, isAuthenticated } = useAuth();
    
    if (isAuthenticated && user) {
        console.log("Username:", user.username);
        console.log("Email:", user.email);
        console.log("Name:", user.name);
    }
    
    return (
        <div>
            <p>Welcome, {user?.username}!</p>
        </div>
    );
}
```

## Available User Properties

The `user` object contains:

- **username** (string | undefined): Keycloak username
- **email** (string | undefined): User's email address
- **name** (string | undefined): User's full name

## Examples

### Example 1: Display User Info

```typescript
import { useAuth } from "@/hooks/use-auth";

const UserProfile = () => {
    const { user } = useAuth();
    
    return (
        <div>
            <h2>Profile</h2>
            <p>Username: {user?.username || "Not available"}</p>
            <p>Email: {user?.email || "Not available"}</p>
            <p>Name: {user?.name || "Not available"}</p>
        </div>
    );
};
```

### Example 2: Conditional Rendering

```typescript
import { useAuth } from "@/hooks/use-auth";

const Dashboard = () => {
    const { user, isAuthenticated } = useAuth();
    
    if (!isAuthenticated) {
        return <p>Please sign in</p>;
    }
    
    return (
        <div>
            <h1>Welcome back, {user?.username}!</h1>
            <p>Email: {user?.email}</p>
        </div>
    );
};
```

### Example 3: Use in API Calls

```typescript
import { useAuth } from "@/hooks/use-auth";
import keycloak from "@/auth/keycloak";

const MyComponent = () => {
    const { user } = useAuth();
    
    const fetchUserData = async () => {
        const response = await fetch("/api/user/profile", {
            headers: {
                Authorization: `Bearer ${keycloak.token}`,
            },
        });
        
        const data = await response.json();
        console.log("User from context:", user);
        console.log("User from API:", data);
    };
    
    return <button onClick={fetchUserData}>Fetch Profile</button>;
};
```

## Data Persistence

- User data is **in-memory** only (React state)
- Data is cleared when the user logs out
- Data is re-populated on page refresh (if Keycloak session is still valid)
- For persistent storage, consider using:
  - localStorage (for non-sensitive data)
  - Backend database (for full profile data)

## Token Refresh

The AuthProvider automatically refreshes the Keycloak token every 60 seconds and updates the user data accordingly:

```typescript
// Set up token refresh interval (every 60 seconds)
const tokenRefreshInterval = setInterval(async () => {
    if (!keycloak.authenticated) return;
    
    const refreshed = await updateToken(60);
    if (refreshed && keycloak.tokenParsed) {
        setUser({
            username: keycloak.tokenParsed.preferred_username,
            email: keycloak.tokenParsed.email,
            name: keycloak.tokenParsed.name,
        });
    }
}, 60000);
```

## Type Definition

The user type is defined in `/client/src/model/user.d.ts`:

```typescript
export interface User {
    username?: string;
    email?: string;
    name?: string;
}
```

## Best Practices

1. **Always check if user exists** before accessing properties:
   ```typescript
   {user?.username}  // Good
   {user.username}   // Bad - may cause error if user is null
   ```

2. **Use optional chaining** for nested properties:
   ```typescript
   user?.profile?.avatar
   ```

3. **Provide fallback values**:
   ```typescript
   user?.username || "Guest"
   ```

4. **Check authentication status** before using user data:
   ```typescript
   if (isAuthenticated && user) {
       // Safe to use user data
   }
   ```

## Components Using User Data

Current components that access user data:

- `/client/src/pages/auth/signin.tsx` - Displays user info after login
- `/client/src/pages/account.tsx` - Shows full user profile
- `/client/src/components/navbar.tsx` - (If applicable) Shows username in nav

## Troubleshooting

### User is null after login
- Check if Keycloak is properly initialized
- Verify JWT token contains user claims
- Check browser console for errors

### User data not updating
- Token refresh may have failed
- Check network tab for refresh token requests
- Verify Keycloak session is still valid

### Type errors
- Ensure you're using optional chaining (`?.`)
- Check that User interface matches actual token claims
