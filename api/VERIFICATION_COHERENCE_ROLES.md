# ✅ Vérification de cohérence Keycloak + Spring Security

## 📊 État actuel

### Configuration SecurityConfig.kt
- ✅ **JWT Authentication Converter personnalisé** : `keycloakJwtAuthenticationConverter()`
- ✅ **Extraction des rôles Keycloak** :
  - `realm_access.roles` → `ROLE_*` (préfixe ajouté)
  - `resource_access.sdmis-frontend.roles` → `ROLE_*` (préfixe ajouté)
- ✅ **Pas de restrictions de rôles sur les endpoints** : seulement `.authenticated()` requis
- ✅ **WebSocket non sécurisé** : `/ws/**`, `/app/**`, `/topic/**` en `.permitAll()`
- ✅ **Tous les `/api/**` requièrent JWT** : `.requestMatchers("/api/**").authenticated()`

### Endpoints contrôleurs
- ✅ **Aucune annotation restrictive** : pas de `@PreAuthorize`, `@Secured`, `@RolesAllowed`
- ✅ **Tous les endpoints REST restent accessibles** pour tout utilisateur authentifié
- ✅ **SecurityExampleController** : endpoints de debug pour tester JWT extraction (non en prod)

---

## 🔄 Flux de requête (sans restrictions)

```
1. Client (browser)
   ↓
2. Authentification Keycloak (login)
   ↓
3. JWT contenant realm_access.roles et resource_access.sdmis-frontend.roles
   ↓
4. Requête API avec "Authorization: Bearer JWT"
   ↓
5. SecurityFilterChain
   ├─ /ws/** , /app/** , /topic/**    → ✅ ALLOWED (no JWT needed)
   ├─ /api/**                          → ✅ ALLOWED (JWT required, any authenticated user)
   └─ autre                            → ❌ DENIED
   ↓
6. JwtAuthenticationConverter
   ├─ Extrait realm_access.roles → ROLE_*
   ├─ Extrait resource_access.sdmis-frontend.roles → ROLE_*
   └─ Crée JwtAuthenticationToken avec ces authorities
   ↓
7. SecurityContext
   └─ authentication.authorities = [ROLE_*, SCOPE_openid, ...]
   ↓
8. Contrôleur
   ├─ ✅ Pas de @PreAuthorize restriction
   ├─ ✅ Pas de hasRole() check
   └─ ✅ Endpoint accessible
```

---

## 🧪 Comment tester sans restrictions

### 1. Obtenir un JWT depuis Keycloak

```bash
# Depuis terminal
curl -X POST http://localhost:8080/auth/realms/sdmis-realm/protocol/openid-connect/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "client_id=sdmis-frontend" \
  -d "username=admin" \
  -d "password=admin" \
  -d "grant_type=password"
```

Réponse :
```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIs...",
  "token_type": "Bearer",
  "expires_in": 300,
  "refresh_token": "...",
  "scope": "openid email profile"
}
```

### 2. Appeler un endpoint API avec JWT

```bash
curl -X GET http://localhost:8080/api/incidents \
  -H "Authorization: Bearer eyJhbGciOiJSUzI1NiIs..."
```

**Réponse attendue :**
- ✅ **200 OK** avec liste des incidents
- (Aucun contrôle de rôle ne bloque)

### 3. Vérifier l'extraction des rôles (debug)

Endpoint de test créé exprès :

```bash
curl -X GET http://localhost:8080/api/examples/my-roles \
  -H "Authorization: Bearer eyJhbGciOiJSUzI1NiIs..."
```

**Réponse :**
```json
{
  "user": "admin",
  "roles": ["ROLE_admin", "ROLE_user"],
  "allAuthorities": ["ROLE_admin", "ROLE_user", "SCOPE_openid"]
}
```

Cela confirme que les rôles Keycloak sont correctement extraits et convertis en `ROLE_*`.

---

## ⚙️ Configuration Keycloak (realm-export.json)

Les rôles doivent être définis dans le realm Keycloak :

### Realm Roles
```json
{
  "roles": {
    "realm": [
      {"name": "admin", "description": "Administrator"},
      {"name": "user", "description": "Regular User"},
      {"name": "manager", "description": "Manager"}
    ]
  }
}
```

### Client Roles (pour sdmis-frontend)
```json
{
  "clients": [
    {
      "clientId": "sdmis-frontend",
      "roles": [
        {"name": "frontend-admin"},
        {"name": "frontend-user"}
      ]
    }
  ]
}
```

### Assignation des rôles à un utilisateur
```json
{
  "users": [
    {
      "username": "admin",
      "realmRoles": ["admin", "user"],
      "clientRoles": {
        "sdmis-frontend": ["frontend-admin"]
      }
    }
  ]
}
```

---

## 🚀 Comment ajouter des restrictions PLUS TARD

Quand tu auras besoin de restreindre les accès par rôle :

### Option 1 : Via annotations sur les méthodes

```kotlin
@RestController
@RequestMapping("/api/incidents")
class IncidentController {
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")  // ← Ajoute ça
    fun deleteIncident(@PathVariable id: Int): ResponseEntity<Void> {
        // Seulement les ADMIN
    }
    
    @GetMapping
    fun getAll(): List<IncidentDto> {
        // Accessible à tous (authentifiés)
    }
}
```

### Option 2 : Via HttpSecurity (globalement)

```kotlin
.authorizeHttpRequests { auth ->
    auth
        .requestMatchers("/api/admin/**").hasRole("ADMIN")  // ← Ajoute ça
        .requestMatchers("/api/**").authenticated()
        .requestMatchers("/ws/**", "/app/**", "/topic/**").permitAll()
        .anyRequest().denyAll()
}
```

---

## 📋 Checklist de cohérence

| Item | Status | Notes |
|------|--------|-------|
| JWT extraction realm roles | ✅ | `realm_access.roles` → `ROLE_*` |
| JWT extraction client roles | ✅ | `resource_access.sdmis-frontend.roles` → `ROLE_*` |
| SecurityFilterChain configured | ✅ | OAuth2 Resource Server activé |
| Endpoints without role restrictions | ✅ | Aucun `@PreAuthorize`, `@Secured` |
| WebSocket not secured | ✅ | `/ws/**`, `/app/**`, `/topic/**` open |
| API endpoints require JWT | ✅ | `/api/**` → `.authenticated()` |
| No breaking changes to business logic | ✅ | Roles extracted but not enforced |
| Example endpoint for testing | ✅ | `/api/examples/my-roles` |
| Documentation | ✅ | Ce fichier + KEYCLOAK_JWT_SECURITY.md |

---

## ❓ Foire aux questions

### "Comment je sais que mes rôles Keycloak sont bien dans le JWT ?"

Décode le JWT via https://jwt.io ou utilise l'endpoint de debug :

```bash
curl -X GET http://localhost:8080/api/examples/custom-check \
  -H "Authorization: Bearer YOUR_JWT"
```

Regarde le champ `"authorities"` dans la réponse.

### "Je peux changer les noms de rôles plus tard ?"

✅ Oui ! Le convertisseur récupère **n'importe quel rôle** depuis Keycloak et le préfixe avec `ROLE_`. Pas besoin de recompiler.

### "Et si je veux des rôles application-spécifiques ?"

Ajoute-les dans le `JwtAuthenticationConverter` :

```kotlin
// Ajouter des rôles basés sur des claims spécifiques
if (jwt.claims["department"] == "ADMIN") {
    authorities += SimpleGrantedAuthority("ROLE_DEPT_ADMIN")
}
```

### "Pourquoi j'ai besoin de `@EnableMethodSecurity` si j'utilise pas @PreAuthorize ?"

Elle l'active pour quand tu en auras besoin. Pas de surcoût si tu ne l'utilises pas. Peut la retirer plus tard si préféré.

---

## 🔐 Points d'attention pour la PROD

1. **HTTPS** : Toujours HTTPS pour Keycloak + API
2. **JWT expiration** : Keycloak : 300s (5 min) par défaut - OK pour dev, ajuster en prod
3. **Secrets Keycloak** : Jamais en dur, utiliser variables d'environnement
4. **CORS** : Configurer les origines spécifiques (pas `*`)
5. **Refresh token** : Implémenter côté client pour renouveler JWT expiré

---

## 📄 Fichiers de référence

- [SecurityConfig.kt](api/src/main/kotlin/sdmis/com/web_api/config/SecurityConfig.kt) - Configuration Spring Security
- [KeycloakJwtAuthenticationConverter.kt](api/src/main/kotlin/sdmis/com/web_api/config/KeycloakJwtAuthenticationConverter.kt) - Extraction des rôles
- [SecurityExampleController.kt](api/src/main/kotlin/sdmis/com/web_api/examples/SecurityExampleController.kt) - Endpoints de test
- [KEYCLOAK_JWT_SECURITY.md](api/KEYCLOAK_JWT_SECURITY.md) - Documentation complète

---

**Status : ✅ Système cohérent et prêt sans restrictions**

Tu peux rajouter les restrictions quand tu le veux sans casser l'existant.
