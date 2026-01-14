# SDMIS - Système de Gestion des Moyens d'Intervention des Sapeurs-Pompiers

## 📋 Description

SDMIS est un système complet de gestion des moyens d'intervention pour les services départementaux d'incendie et de secours. L'application permet la gestion en temps réel des véhicules, des pompiers, des casernes et des interventions d'urgence.

### Fonctionnalités principales

- 🚒 **Gestion des véhicules** - Suivi GPS en temps réel, états, équipements
- 👨‍🚒 **Gestion des pompiers** - Profils, affectations, spécialités
- 🏢 **Gestion des casernes** - Infrastructure et ressources
- 🚨 **Gestion des incidents** - Création, suivi et clôture des interventions
- 🗺️ **Cartographie** - Visualisation temps réel sur Google Maps
- 🔔 **Notifications temps réel** - Alertes WebSocket pour les nouvelles interventions
- 📊 **Tableau de bord Grafana** - Métriques et statistiques opérationnelles
- 🔐 **Authentification sécurisée** - Keycloak avec support 2FA (TOTP)

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              SDMIS Architecture                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│    ┌─────────────┐     ┌─────────────┐     ┌─────────────────────────┐ │
│    │   Client    │────▶│     API     │────▶│  PostgreSQL (database)  │ │
│    │  (React)    │     │  (Kotlin)   │     │       Port: 5432        │ │
│    │ Port: 5173  │     │ Port: 8081  │     └─────────────────────────┘ │
│    └─────────────┘     └──────┬──────┘                                  │
│           │                   │            ┌─────────────────────────┐ │
│           │                   ├───────────▶│   MongoDB (documents)   │ │
│           │                   │            │       Port: 27017       │ │
│           │                   │            └─────────────────────────┘ │
│           │                   │                                         │
│           │            ┌──────▼──────┐     ┌─────────────────────────┐ │
│           │            │  WebSocket  │     │   RabbitMQ (messages)   │ │
│           │            │   /ws       │◀───▶│    Ports: 5672/15672    │ │
│           │            └─────────────┘     └─────────────────────────┘ │
│           │                                                             │
│           │            ┌─────────────┐     ┌─────────────────────────┐ │
│           └───────────▶│  Keycloak   │     │   Grafana (metrics)     │ │
│                        │ Port: 8080  │     │       Port: 3000        │ │
│                        └─────────────┘     └─────────────────────────┘ │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Prérequis

- **Docker** >= 20.10
- **Docker Compose** >= 2.0
- **Node.js** >= 20.x (pour le développement frontend)
- **JDK** >= 17 (pour le développement backend)

---

## 🚀 Installation et Lancement

### Démarrage rapide (Docker)

1. **Cloner le repository**
   ```bash
   git clone <repository-url>
   cd Projet
   ```

2. **Lancer tous les services**
   ```bash
   docker compose up -d
   ```

3. **Accéder à l'application**
   - 🌐 **Application web** : http://localhost:5173
   - 🔐 **Keycloak** : http://localhost:8080
   - 📊 **Grafana** : http://localhost:3000
   - 🐘 **PgAdmin** : http://localhost:5050
   - 🐇 **RabbitMQ Management** : http://localhost:15672
   - 🍃 **Mongo Express** : http://localhost:8082

### Arrêter les services

```bash
docker compose down
```

### Réinitialiser les données

```bash
docker compose down -v  # Supprime également les volumes
docker compose up -d
```

---

## 📦 Services Docker

| Service | Image | Port(s) | Description |
|---------|-------|---------|-------------|
| `database` | `postgres:16` | 5432 | Base de données principale PostgreSQL |
| `pgadmin` | `dpage/pgadmin4` | 5050 | Interface d'administration PostgreSQL |
| `keycloak` | Custom | 8080 | Serveur d'authentification OAuth2/OIDC |
| `api` | Custom (Kotlin) | 8081 | API REST Spring Boot |
| `client` | `node:20-alpine` | 5173 | Application frontend React |
| `rabbitmq` | `rabbitmq:3-management` | 5672, 15672 | Message broker pour les simulateurs |
| `mongodb` | `mongo:7` | 27017 | Base de données documents (photos) |
| `mongo-express` | `mongo-express` | 8082 | Interface d'administration MongoDB |
| `grafana` | `grafana/grafana:latest` | 3000 | Tableaux de bord et métriques |

---

## 🔑 Identifiants par défaut

### Keycloak (Administration)
- **URL** : http://localhost:8080/admin
- **Utilisateur** : `admin`
- **Mot de passe** : `admin`

### Application SDMIS
- **Administrateur** : `admin` / `admin`
- **Utilisateur test** : `user` / `user`

### PgAdmin
- **Email** : `admin@sdmis.com`
- **Mot de passe** : `admin`

### Grafana
- **Utilisateur** : `admin`
- **Mot de passe** : `admin`

### RabbitMQ
- **Utilisateur** : `admin`
- **Mot de passe** : `admin`

### MongoDB
- **Utilisateur** : `admin`
- **Mot de passe** : `admin`

---

## 💻 Développement

### Frontend (React/TypeScript)

```bash
cd client
npm install
npm run dev
```

Le serveur de développement démarre sur http://localhost:5173

**Technologies utilisées :**
- React 18
- TypeScript
- Vite
- Material UI
- TanStack Query
- Zustand
- SockJS (WebSocket)

### Backend (Kotlin/Spring Boot)

```bash
cd api
./gradlew bootRun
```

L'API démarre sur http://localhost:8081

**Technologies utilisées :**
- Kotlin
- Spring Boot 3.4
- Spring Security (OAuth2)
- Spring Data JPA
- WebSocket STOMP
- PostgreSQL
- MongoDB

### Simulateur de véhicules (Java)

```bash
cd simulation/Simul_sdm
./run-with-auth.sh  # Linux/Mac
# ou
run-with-auth.bat   # Windows
```

---

## 📁 Structure du Projet

```
Projet/
├── api/                    # Backend Kotlin/Spring Boot
│   ├── src/
│   │   ├── main/kotlin/    # Code source
│   │   └── test/kotlin/    # Tests unitaires
│   └── build.gradle.kts
│
├── client/                 # Frontend React/TypeScript
│   ├── src/
│   │   ├── components/     # Composants React
│   │   ├── pages/          # Pages de l'application
│   │   ├── services/       # Services API
│   │   └── hooks/          # Hooks personnalisés
│   └── package.json
│
├── bdd/                    # Scripts d'initialisation BDD
│   └── init-db/
│
├── keycloak/               # Configuration Keycloak
│   ├── Dockerfile
│   ├── realm-export.json   # Configuration du realm
│   └── themes/             # Thème personnalisé
│
├── grafana/                # Configuration Grafana
│   ├── dashboards/         # Tableaux de bord JSON
│   └── provisioning/       # Auto-provisioning
│
├── simulation/             # Simulateur de véhicules
│   └── Simul_sdm/          # Application Java
│
├── decision-engine/        # Moteur de décision (Node.js)
│
├── scripts/                # Scripts utilitaires
│
├── docker-compose.yml      # Orchestration Docker
└── README.md
```

---

## 🔌 API Endpoints

La documentation complète des endpoints API est disponible dans [api/ENDPOINTS.md](api/ENDPOINTS.md).

### Principales routes

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | `/api` | Health check |
| GET | `/api/vehicles` | Liste des véhicules |
| GET | `/api/incidents` | Liste des incidents |
| GET | `/api/firefighters` | Liste des pompiers |
| GET | `/api/interventions` | Liste des interventions |
| GET | `/api/infrastructure/barracks` | Liste des casernes |

---

## 📡 WebSocket

L'application utilise WebSocket STOMP pour les notifications temps réel.

### Connexion
```
ws://localhost:8081/ws
```

### Topics de souscription
- `/topic/notifications` - Notifications globales
- `/topic/incidents` - Mises à jour des incidents
- `/topic/vehicle-positions` - Positions des véhicules

---

## 📊 Grafana Dashboard

Un tableau de bord complet est pré-configuré dans Grafana avec :

- **Métriques générales** - Compteurs véhicules, pompiers, incidents
- **Suivi des incidents** - États, types, évolution temporelle
- **Gestion des véhicules** - États, disponibilité par caserne
- **Effectifs** - Répartition par caserne et spécialité
- **Notifications** - Activité temps réel

Accès : http://localhost:3000 (admin/admin)

---

## 🧪 Tests

### Tests Backend
```bash
cd api
./gradlew test
```

### Tests Frontend
```bash
cd client
npm run test
npm run coverage  # Avec couverture
```

---

## 🔧 Configuration

### Variables d'environnement

Les principales variables sont définies dans `docker-compose.yml` :

| Variable | Service | Description |
|----------|---------|-------------|
| `POSTGRES_DB` | database | Nom de la base |
| `POSTGRES_USER` | database | Utilisateur PostgreSQL |
| `KEYCLOAK_ADMIN` | keycloak | Admin Keycloak |
| `SPRING_PROFILES_ACTIVE` | api | Profil Spring |
| `VITE_API_URL` | client | URL de l'API |

### Google Maps API

Pour activer la cartographie, configurez votre clé API dans l'API :
```properties
# api/src/main/resources/application.properties
google.maps.api-key=YOUR_API_KEY
```

---

## 📝 Licence

Ce projet est développé dans le cadre de la formation CPE Lyon.

---

## 👥 Contributeurs

- Équipe CPE4 - Projet SDMIS
