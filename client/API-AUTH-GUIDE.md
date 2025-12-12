# Guide : Utilisation des API avec Authentication

## ❌ Ancien comportement (PROBLÉMATIQUE)

```tsx
// À chaque changement d'URL → vérification auth → redirection Keycloak
useEffect(() => {
    if (!isAuthenticated) {
        navigate("/auth/signin");
    }
}, [location.pathname]); // ← PROBLÈME : déclenché à chaque URL
```

**Problème :**
- Navigation interne déclenche des redirections
- Perte de performance
- Mauvaise UX

---

## ✅ Nouveau comportement (CORRECT)

### 1. Vérification auth uniquement au changement de statut

```tsx
useEffect(() => {
    if (!isAuthenticated && !isAuthRoute) {
        navigate("/auth/signin");
    }
}, [isAuthenticated, isLoading]); // ← Seulement au changement d'auth
```

### 2. Utiliser `fetchWithAuth` pour les API

```tsx
import { getWithAuth, postWithAuth } from "@/lib/api";

// GET request
const fetchUserData = async () => {
    try {
        const data = await getWithAuth<User>("/api/user/profile");
        console.log(data);
    } catch (error) {
        console.error("Failed to fetch user data:", error);
    }
};

// POST request
const createPost = async () => {
    try {
        const result = await postWithAuth("/api/posts", {
            title: "Hello",
            content: "World"
        });
        console.log(result);
    } catch (error) {
        console.error("Failed to create post:", error);
    }
};
```

---

## 🔐 Auto-refresh du token

Le système gère automatiquement :

1. **Vérification avant chaque requête** → token valide ?
2. **Refresh automatique** si token expire < 30s
3. **Retry de la requête** avec nouveau token
4. **Redirection login** seulement si refresh échoue

```typescript
// Dans api.ts
await updateToken(30); // Refresh si expiration < 30s
const token = keycloak.token;

fetch(url, {
    headers: {
        'Authorization': `Bearer ${token}`
    }
});
```

---

## 📦 Fonctions disponibles

### `fetchWithAuth(url, options)`
Fetch basique avec auth header et auto-refresh

### `getWithAuth<T>(url)`
GET request typée

### `postWithAuth<T>(url, data)`
POST request avec body JSON

### `putWithAuth<T>(url, data)`
PUT request

### `deleteWithAuth<T>(url)`
DELETE request

---

## 🎯 Exemple complet dans un composant

```tsx
import { useEffect, useState } from "react";
import { getWithAuth } from "@/lib/api";

interface UserProfile {
    id: string;
    name: string;
    email: string;
}

const ProfilePage = () => {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const data = await getWithAuth<UserProfile>("/api/user/profile");
                setProfile(data);
            } catch (error) {
                console.error("Error loading profile:", error);
            } finally {
                setLoading(false);
            }
        };

        loadProfile();
    }, []);

    if (loading) return <div>Loading...</div>;
    
    return (
        <div>
            <h1>{profile?.name}</h1>
            <p>{profile?.email}</p>
        </div>
    );
};
```

---

## 🚀 Avantages

✅ **Pas de redirection** à chaque changement d'URL  
✅ **Token refresh automatique** en arrière-plan  
✅ **Une seule redirection login** si vraiment nécessaire  
✅ **Meilleure performance**  
✅ **Meilleure UX**  

---

## 🔧 Configuration Keycloak

Le token est configuré dans `keycloak.ts` :

```typescript
keycloak.init({
    onLoad: "check-sso",     // Vérifie SSO sans forcer login
    pkceMethod: "S256"        // Sécurité PKCE
});
```

Le token est automatiquement :
- Stocké dans la session
- Rafraîchi avant expiration
- Inclus dans les requêtes API
