# 🔧 Fix: Keycloak Breaking SPA Navigation

## ❌ Problème initial

Dans une Single Page Application (SPA), **Keycloak causait des rechargements de page** à chaque changement de route, cassant complètement l'expérience SPA.

### Causes identifiées :

1. **`silentCheckSsoRedirectUri`** créait un iframe qui pouvait causer des redirections
2. **`checkLoginIframe`** activé par défaut causait des vérifications SSO qui rechargent la page
3. **`useEffect` dans `app.tsx`** se déclenchait à chaque changement d'URL
4. **Token refresh trop agressif** (toutes les 30s) causait des re-renders
5. **Événements Keycloak** (`onAuthSuccess`) changeaient l'état d'auth à chaque refresh

---

## ✅ Solutions appliquées

### 1. **keycloak.ts** - Configuration SPA-friendly

```typescript
// ❌ AVANT
keycloak.init({
    onLoad: "check-sso",
    pkceMethod: "S256",
    silentCheckSsoRedirectUri: window.location.origin + "/silent-check-sso.html",
});

// ✅ APRÈS
keycloak.init({
    onLoad: "check-sso",
    pkceMethod: "S256",
    checkLoginIframe: false, // CRITIQUE: Désactive l'iframe qui cause des reloads
});
```

**Pourquoi ?**
- `checkLoginIframe: false` empêche Keycloak de créer un iframe caché qui vérifie la session
- Cet iframe peut causer des redirections inattendues dans une SPA

---

### 2. **app.tsx** - Vérification auth UNIQUEMENT au mount

```typescript
// ❌ AVANT - Se déclenchait à chaque changement d'URL
useEffect(() => {
    // ...vérifications...
}, [isAuthenticated, isLoading, navigate, location.pathname]); // ← location.pathname !

// ✅ APRÈS - Se déclenche UNIQUEMENT au changement d'auth
useEffect(() => {
    if (isLoading) return;
    const isAuthRoute = location.pathname.startsWith("/auth");
    
    if (isAuthenticated && isAuthRoute) {
        navigate("/", { replace: true });
    } else if (!isAuthenticated && !isAuthRoute) {
        navigate("/auth/signin", { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
}, [isAuthenticated, isLoading]); // ← PAS de location.pathname !
```

**Pourquoi ?**
- Sans `location.pathname` dans les deps, le `useEffect` ne se déclenche que quand l'état d'auth change
- On lit `location.pathname` DANS le useEffect mais on ne l'écoute pas
- Résultat : **navigation React pure, sans vérification Keycloak à chaque route**

---

### 3. **auth-provider.tsx** - Token refresh moins aggressif

```typescript
// ❌ AVANT
setInterval(async () => {
    const refreshed = await updateToken(30);
    // ...
}, 30000); // Toutes les 30 secondes

// ✅ APRÈS
setInterval(async () => {
    if (!keycloak.authenticated) return; // Vérif avant refresh
    const refreshed = await updateToken(60); // Refresh si expire dans 60s
    // ...
}, 60000); // Toutes les 60 secondes
```

**Pourquoi ?**
- Moins de vérifications = moins de risques de side-effects
- Vérification `keycloak.authenticated` évite les erreurs
- 60s est suffisant (tokens expirent généralement après 5min)

---

### 4. **Suppression des événements problématiques**

```typescript
// ❌ SUPPRIMÉ - Causait des changements d'état à chaque token refresh
keycloak.onAuthSuccess = () => {
    setIsAuthenticated(true); // ← Déclenchait des re-renders !
};

// ✅ GARDÉ mais amélioré
keycloak.onTokenExpired = async () => {
    await updateToken(-1); // Tente un refresh silencieux
    // Ne change pas l'état sauf si le refresh échoue
};
```

---

## 🎯 Résultat final

### Comportement maintenant :

1. **Au démarrage de l'app** :
   - Keycloak s'initialise UNE FOIS
   - Vérifie l'auth via `check-sso` (pas de redirect si pas connecté)
   - Met à jour l'état React

2. **Pendant la navigation** :
   - ✅ Navigation React pure (pas de reload)
   - ✅ Pas de vérification Keycloak
   - ✅ Token refresh silencieux en arrière-plan

3. **Si token expire** :
   - Refresh silencieux automatique
   - Seulement si refresh échoue → redirect vers login

4. **Si utilisateur se déconnecte** :
   - `logout()` redirige vers `/auth/signin`
   - Navigation React normale

---

## 🚀 Avantages

✅ **Vrai comportement SPA** - Pas de reload de page  
✅ **Navigation instantanée** - React Router gère tout  
✅ **Token refresh silencieux** - Utilisateur ne voit rien  
✅ **Une seule source de vérité** - `app.tsx` gère les redirections  
✅ **Performance optimale** - Moins de vérifications inutiles  

---

## 📋 Checklist de validation

- [ ] Navigation entre pages ne recharge PAS la page
- [ ] Token se rafraîchit automatiquement (check console logs)
- [ ] Logout redirige correctement
- [ ] Login redirige correctement
- [ ] Pas de loop de redirections
- [ ] Pas d'erreurs Keycloak dans la console

---

## 🔍 Debugging

Si problèmes persistent :

```bash
# Dans la console browser
1. Vérifier que checkLoginIframe est false
   > keycloak.checkLoginIframe
   < false

2. Vérifier les logs de navigation
   > Rechercher "Auth check:" dans console

3. Vérifier les token refresh
   > Rechercher "Token refreshed" dans console
```

---

## ⚠️ À NE PAS FAIRE

❌ Ne PAS ajouter `location.pathname` dans les deps du useEffect d'auth  
❌ Ne PAS utiliser `onAuthSuccess` qui se déclenche à chaque refresh  
❌ Ne PAS activer `checkLoginIframe` (sauf besoin SSO multi-tabs)  
❌ Ne PAS vérifier l'auth à chaque changement de route  
❌ Ne PAS appeler `keycloak.login()` sans raison valide  

---

## 📚 Ressources

- [Keycloak JS Adapter](https://www.keycloak.org/docs/latest/securing_apps/#_javascript_adapter)
- [SPA Best Practices](https://www.keycloak.org/docs/latest/securing_apps/#_spa)
