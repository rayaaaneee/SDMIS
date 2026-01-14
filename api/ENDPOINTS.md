# SDMIS API - Documentation des Endpoints

## Base URL

```
http://localhost:8081
```

## Authentification

La plupart des endpoints nécessitent un token JWT valide obtenu via Keycloak.

**Header requis :**
```
Authorization: Bearer <token>
```

---

## Table des matières

1. [Health Check](#health-check)
2. [Configuration](#configuration)
3. [Véhicules](#véhicules)
4. [Incidents](#incidents)
5. [Pompiers](#pompiers)
6. [Interventions](#interventions)
7. [Infrastructure](#infrastructure)
8. [Utilisateur](#utilisateur)
9. [Administration](#administration)
10. [Notifications](#notifications)
11. [Référentiel](#référentiel)
12. [Simulateur Java](#simulateur-java)

---

## Health Check

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api` | Vérification que l'API est opérationnelle | ❌ Non |

**Réponse :** `"Hello World!"`

---

## Configuration

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api/config/google-maps-api-key` | Récupère la clé API Google Maps | ❌ Non |

**Réponse :**
```json
{
  "apiKey": "YOUR_API_KEY"
}
```

---

## Véhicules

### Endpoints principaux

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api/vehicles` | Liste tous les véhicules | ✅ Oui |
| `GET` | `/api/vehicles/{id}` | Récupère un véhicule par ID | ✅ Oui |
| `POST` | `/api/vehicles` | Crée un nouveau véhicule | ✅ Oui |
| `DELETE` | `/api/vehicles/{id}` | Supprime un véhicule | ✅ Oui |
| `GET` | `/api/vehicles/{id}/equipment` | Liste les équipements d'un véhicule | ✅ Oui |
| `POST` | `/api/vehicles/{id}/equipment` | Ajoute un équipement à un véhicule | ✅ Oui |
| `DELETE` | `/api/vehicles/{vehicleId}/equipment/{equipmentId}` | Supprime un équipement | ✅ Oui |

### Positions et États

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api/vehicles/positions` | Positions de tous les véhicules | ✅ Oui |
| `GET` | `/api/vehicles/{id}/positions` | Historique des positions d'un véhicule | ✅ Oui |
| `POST` | `/api/vehicles/{id}/positions` | Ajoute une position à un véhicule | ✅ Oui |
| `PUT` | `/api/vehicles/{id}/state` | Met à jour l'état d'un véhicule | ✅ Oui |

### Corps de requête

**Créer un véhicule (POST `/api/vehicles`):**
```json
{
  "licensePlate": "AB-123-CD",
  "type": "VSAV",
  "barracksId": 1,
  "state": "AVAILABLE",
  "lat": 45.75,
  "lon": 4.85
}
```

**Ajouter une position (POST `/api/vehicles/{id}/positions`):**
```json
{
  "lat": 45.7578,
  "lon": 4.8320,
  "timestamp": "2024-01-15T10:30:00Z"
}
```

**Mettre à jour l'état (PUT `/api/vehicles/{id}/state`):**
```json
{
  "state": "ON_ROUTE"
}
```

**États possibles :** `AVAILABLE`, `ON_ROUTE`, `ON_SITE`, `RETURNING`, `UNAVAILABLE`

---

## Incidents

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api/incidents` | Liste tous les incidents | ✅ Oui |
| `GET` | `/api/incidents/{id}` | Récupère un incident par ID | ✅ Oui |
| `POST` | `/api/incidents` | Crée un nouvel incident | ✅ Oui |
| `PUT` | `/api/incidents/{id}` | Met à jour un incident | ✅ Oui |
| `DELETE` | `/api/incidents/{id}` | Supprime un incident | ✅ Oui |

### Corps de requête

**Créer un incident (POST `/api/incidents`):**
```json
{
  "title": "Incendie d'appartement",
  "description": "Feu dans un appartement au 3ème étage",
  "address": "15 Rue de la République, Lyon",
  "lat": 45.7640,
  "lon": 4.8357,
  "typeId": 1,
  "intensity": 3,
  "status": "DECLARED"
}
```

**Statuts possibles :** `DECLARED`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`

---

## Pompiers

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api/firefighters` | Liste tous les pompiers | ✅ Oui |
| `GET` | `/api/firefighters/{id}` | Récupère un pompier par ID | ✅ Oui |
| `POST` | `/api/firefighters` | Crée un nouveau pompier | ✅ Oui |
| `PUT` | `/api/firefighters/{id}` | Met à jour un pompier | ✅ Oui |
| `DELETE` | `/api/firefighters/{id}` | Supprime un pompier | ✅ Oui |
| `GET` | `/api/firefighters/{id}/profile-picture` | Récupère la photo de profil | ✅ Oui |
| `POST` | `/api/firefighters/{id}/profile-picture` | Upload une photo de profil | ✅ Oui |
| `DELETE` | `/api/firefighters/{id}/profile-picture` | Supprime la photo de profil | ✅ Oui |

### Corps de requête

**Créer un pompier (POST `/api/firefighters`):**
```json
{
  "firstName": "Jean",
  "surname": "Dupont",
  "username": "jdupont",
  "role": "FIREFIGHTER",
  "barracksId": 1,
  "vehicleId": 5,
  "specialtyIds": [1, 3]
}
```

---

## Interventions

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api/interventions` | Liste toutes les interventions | ✅ Oui |
| `GET` | `/api/interventions/{id}` | Récupère une intervention par ID | ✅ Oui |
| `POST` | `/api/interventions` | Crée une nouvelle intervention | ✅ Oui |
| `POST` | `/api/interventions/{id}/vehicles` | Ajoute un véhicule à l'intervention | ✅ Oui |
| `DELETE` | `/api/interventions/{id}/vehicles/{vehicleId}` | Retire un véhicule | ✅ Oui |
| `PUT` | `/api/interventions/{id}/close` | Clôture une intervention | ✅ Oui |

### Corps de requête

**Créer une intervention (POST `/api/interventions`):**
```json
{
  "incidentId": 5,
  "vehicleIds": [1, 3, 7]
}
```

**Ajouter un véhicule (POST `/api/interventions/{id}/vehicles`):**
```json
{
  "vehicleId": 12
}
```

---

## Infrastructure

### Casernes

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api/infrastructure/barracks` | Liste toutes les casernes | ✅ Oui |
| `GET` | `/api/infrastructure/barracks/{id}` | Récupère une caserne par ID | ✅ Oui |
| `POST` | `/api/infrastructure/barracks` | Crée une nouvelle caserne | ✅ Oui |
| `PUT` | `/api/infrastructure/barracks/{id}` | Met à jour une caserne | ✅ Oui |
| `DELETE` | `/api/infrastructure/barracks/{id}` | Supprime une caserne | ✅ Oui |

### Points d'eau

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api/infrastructure/points-eau` | Liste tous les points d'eau | ✅ Oui |
| `GET` | `/api/infrastructure/points-eau/{id}` | Récupère un point d'eau par ID | ✅ Oui |
| `POST` | `/api/infrastructure/points-eau` | Crée un nouveau point d'eau | ✅ Oui |
| `PUT` | `/api/infrastructure/points-eau/{id}` | Met à jour un point d'eau | ✅ Oui |
| `DELETE` | `/api/infrastructure/points-eau/{id}` | Supprime un point d'eau | ✅ Oui |

### Obstacles

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api/infrastructure/obstacles` | Liste tous les obstacles | ✅ Oui |
| `GET` | `/api/infrastructure/obstacles/{id}` | Récupère un obstacle par ID | ✅ Oui |
| `POST` | `/api/infrastructure/obstacles` | Crée un nouvel obstacle | ✅ Oui |
| `PUT` | `/api/infrastructure/obstacles/{id}` | Met à jour un obstacle | ✅ Oui |
| `DELETE` | `/api/infrastructure/obstacles/{id}` | Supprime un obstacle | ✅ Oui |

### Lieux à risques

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api/infrastructure/lieux-risques` | Liste tous les lieux à risques | ✅ Oui |
| `GET` | `/api/infrastructure/lieux-risques/{id}` | Récupère un lieu à risque par ID | ✅ Oui |
| `POST` | `/api/infrastructure/lieux-risques` | Crée un nouveau lieu à risque | ✅ Oui |
| `PUT` | `/api/infrastructure/lieux-risques/{id}` | Met à jour un lieu à risque | ✅ Oui |
| `DELETE` | `/api/infrastructure/lieux-risques/{id}` | Supprime un lieu à risque | ✅ Oui |

### Hôpitaux

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api/infrastructure/hopitaux` | Liste tous les hôpitaux | ✅ Oui |
| `GET` | `/api/infrastructure/hopitaux/{id}` | Récupère un hôpital par ID | ✅ Oui |
| `POST` | `/api/infrastructure/hopitaux` | Crée un nouvel hôpital | ✅ Oui |
| `PUT` | `/api/infrastructure/hopitaux/{id}` | Met à jour un hôpital | ✅ Oui |
| `DELETE` | `/api/infrastructure/hopitaux/{id}` | Supprime un hôpital | ✅ Oui |

---

## Utilisateur

### Profil

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api/user/profile` | Récupère le profil de l'utilisateur connecté | ✅ Oui |
| `PUT` | `/api/user/profile` | Met à jour le profil | ✅ Oui |
| `POST` | `/api/user/change-password` | Change le mot de passe | ✅ Oui |

### Photo de profil

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api/user/profile-picture` | Récupère la photo de profil | ✅ Oui |
| `POST` | `/api/user/profile-picture` | Upload une photo de profil | ✅ Oui |
| `DELETE` | `/api/user/profile-picture` | Supprime la photo de profil | ✅ Oui |

### Authentification à deux facteurs (2FA)

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api/user/2fa/status` | Vérifie si la 2FA est activée | ✅ Oui |
| `POST` | `/api/user/2fa/enable` | Initialise l'activation de la 2FA | ✅ Oui |
| `POST` | `/api/user/2fa/verify` | Vérifie le code TOTP et active la 2FA | ✅ Oui |
| `POST` | `/api/user/2fa/disable` | Désactive la 2FA | ✅ Oui |
| `POST` | `/api/user/2fa/login-verify` | Vérifie le code TOTP lors de la connexion | ✅ Oui |

### Corps de requête

**Changer le mot de passe (POST `/api/user/change-password`):**
```json
{
  "currentPassword": "ancienMotDePasse",
  "newPassword": "nouveauMotDePasse"
}
```

**Vérifier code 2FA (POST `/api/user/2fa/verify`):**
```json
{
  "code": "123456"
}
```

---

## Administration

> ⚠️ Ces endpoints nécessitent le rôle `ADMIN`.

### Gestion des utilisateurs

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api/admin/users` | Liste tous les utilisateurs Keycloak | ✅ Admin |
| `GET` | `/api/admin/users/{username}` | Récupère un utilisateur par username | ✅ Admin |
| `POST` | `/api/admin/users` | Crée un nouvel utilisateur | ✅ Admin |
| `PUT` | `/api/admin/users/{username}` | Met à jour un utilisateur | ✅ Admin |
| `DELETE` | `/api/admin/users/{username}` | Supprime un utilisateur | ✅ Admin |
| `PUT` | `/api/admin/users/{username}/role` | Met à jour le rôle d'un utilisateur | ✅ Admin |
| `PUT` | `/api/admin/users/{username}/barracks` | Assigne une caserne à un utilisateur | ✅ Admin |
| `PUT` | `/api/admin/users/{username}/vehicle` | Assigne un véhicule à un utilisateur | ✅ Admin |
| `GET` | `/api/admin/users/{username}/profile-picture` | Récupère la photo d'un utilisateur | ✅ Admin |

### Corps de requête

**Créer un utilisateur (POST `/api/admin/users`):**
```json
{
  "username": "nouveau_user",
  "email": "user@example.com",
  "firstName": "Prénom",
  "lastName": "Nom",
  "password": "motDePasse123",
  "role": "USER"
}
```

**Mettre à jour le rôle (PUT `/api/admin/users/{username}/role`):**
```json
{
  "role": "ADMIN"
}
```

**Assigner une caserne (PUT `/api/admin/users/{username}/barracks`):**
```json
{
  "barracksId": 3
}
```

**Assigner un véhicule (PUT `/api/admin/users/{username}/vehicle`):**
```json
{
  "vehicleId": 7
}
```

---

## Notifications

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/notifications/unread` | Liste les notifications non lues | ✅ Oui |
| `GET` | `/notifications/history` | Historique des notifications | ✅ Oui |
| `POST` | `/notifications/{id}/read` | Marque une notification comme lue | ✅ Oui |
| `POST` | `/notifications/read-all` | Marque toutes les notifications comme lues | ✅ Oui |

### WebSocket

**Connexion :** `ws://localhost:8081/ws`

**Souscription aux notifications :**
```javascript
stompClient.subscribe('/topic/notifications', callback);
```

---

## Référentiel

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api/referentiel/incident-types` | Liste les types d'incidents | ✅ Oui |
| `GET` | `/api/referentiel/specialties` | Liste les spécialités des pompiers | ✅ Oui |

---

## Simulateur Java

> Ces endpoints sont utilisés par le simulateur de véhicules Java.

| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api/java-simul/casernes` | Liste des casernes pour le simulateur | ✅ Oui |
| `GET` | `/api/java-simul/casernes/{id}` | Détails d'une caserne | ✅ Oui |
| `GET` | `/api/java-simul/incidents` | Liste des incidents actifs | ✅ Oui |
| `GET` | `/api/java-simul/incidents/declared` | Incidents déclarés (non assignés) | ✅ Oui |
| `GET` | `/api/java-simul/vehicles` | Liste des véhicules | ✅ Oui |
| `GET` | `/api/java-simul/vehicles/{id}` | Détails d'un véhicule | ✅ Oui |
| `POST` | `/api/java-simul/vehicles/{id}/positions` | Envoie une position de véhicule | ✅ Oui |
| `PUT` | `/api/java-simul/vehicles/{id}/state` | Met à jour l'état d'un véhicule | ✅ Oui |
| `POST` | `/api/java-simul/interventions` | Crée une intervention | ✅ Oui |
| `PUT` | `/api/java-simul/interventions/{id}/close` | Clôture une intervention | ✅ Oui |
| `GET` | `/api/java-simul/ping` | Health check du simulateur | ✅ Oui |

---

## Codes de réponse HTTP

| Code | Description |
|------|-------------|
| `200` | Succès |
| `201` | Ressource créée |
| `204` | Succès sans contenu |
| `400` | Requête invalide |
| `401` | Non authentifié |
| `403` | Accès interdit |
| `404` | Ressource non trouvée |
| `409` | Conflit (ressource existante) |
| `500` | Erreur serveur |

---

## Exemples avec cURL

### Authentification

```bash
# Obtenir un token
TOKEN=$(curl -s -X POST "http://localhost:8080/realms/sdmis/protocol/openid-connect/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "client_id=sdmis-client" \
  -d "grant_type=password" \
  -d "username=admin" \
  -d "password=admin" | jq -r '.access_token')
```

### Utilisation de l'API

```bash
# Liste des véhicules
curl -H "Authorization: Bearer $TOKEN" http://localhost:8081/api/vehicles

# Créer un incident
curl -X POST -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","lat":45.75,"lon":4.85,"typeId":1,"intensity":2}' \
  http://localhost:8081/api/incidents

# Liste des casernes
curl -H "Authorization: Bearer $TOKEN" http://localhost:8081/api/infrastructure/barracks
```

---

## Collection Postman

Une collection Postman est disponible dans le fichier `SDMIS_Export_Postman2.json` à la racine du dossier `api/`.

Importez-la dans Postman pour tester facilement tous les endpoints.
