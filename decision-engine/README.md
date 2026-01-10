# SDMIS Decision Engine

Moteur de décision intelligent pour l'affectation optimale des véhicules d'urgence dans le système SDMIS.

## 🎯 Fonctionnalités

- **Analyse intelligente des incidents** : Calcul automatique des besoins en fonction du type et de la gravité
- **Scoring des véhicules** : Algorithme de notation basé sur la distance, la spécialisation et la disponibilité
- **API REST** : Interface simple pour l'intégration avec le front-end et la simulation
- **Temps réel** : Traitement rapide des demandes d'affectation

## 🚀 Installation

```bash
cd decision-engine
npm install
```

## 🔧 Configuration

Créer un fichier `.env` :

```env
PORT=3001
NODE_ENV=development
```

## 📦 Scripts

```bash
# Développement
npm run dev

# Build
npm run build

# Production
npm start

# Tests
npm test

# Linting
npm run lint
```

## 🌐 API Endpoints

### Health Check
```
GET /health
```

### Analyse d'incident
```
POST /api/decision/analyze
```

**Body:**
```json
{
  "incident": {
    "type": "fire",
    "latitude": 45.764043,
    "longitude": 4.835659,
    "severity": 3,
    "besoinEau": 2000,
    "besoinEchelle": false,
    "besoinMedecin": false
  },
  "availableVehicles": [
    {
      "id": 1,
      "licensePlate": "FPT-001-69",
      "radioName": "FOURGON-POMPE-TONNE-01",
      "type": "FOURGON-POMPE-TONNE",
      "status": "CASERNE",
      "availability": true,
      "latitude": 45.7640,
      "longitude": 4.8357,
      "waterCapacity": 3000,
      "estMedicalise": false
    }
  ]
}
```

**Response:**
```json
{
  "incident": { ... },
  "requirements": {
    "besoinEau": 2000,
    "besoinEchelle": false,
    "besoinMedecin": false,
    "priorite": "HIGH"
  },
  "recommendedVehicles": [
    {
      "vehicle": { ... },
      "score": 85,
      "distance": 1.2,
      "travelTime": 1.44,
      "reasons": [
        "Distance: 1.2km (98 pts)",
        "Eau: 3000L >= 2000L requis (+50 pts)",
        "FPT polyvalent (+10 pts)",
        "En caserne (+100 pts)"
      ],
      "distanceScore": 98,
      "specializationScore": 60,
      "availabilityScore": 100
    }
  ],
  "analysis": {
    "totalVehiclesAnalyzed": 1,
    "averageDistance": 1.2,
    "averageScore": 85,
    "processingTime": 5
  },
  "timestamp": "2024-01-09T16:30:00.000Z"
}
```

### Calcul des besoins
```
POST /api/decision/requirements
```

## 🧮 Algorithme de Scoring

Le moteur utilise un algorithme de scoring pondéré :

- **Distance (40%)** : Plus proche = meilleur score
- **Spécialisation (40%)** : Adéquation équipement/besoins
- **Disponibilité (20%)** : Statut du véhicule

### Critères de spécialisation

- **Eau** : Capacité vs besoins de l'incident
- **Médical** : Véhicule médicalisé pour urgences médicales
- **Échelle** : EPA pour sauvetages en hauteur
- **Type** : Bonus pour véhicules polyvalents (FPT, CCF)

## 🔗 Intégration

Le moteur s'intègre avec :
- **Front-end React** : Via l'API REST
- **Simulation Java** : Via les classes `DecisionEngineClient` et `DecisionEngineDialog`
- **API Spring Boot** : Pour les données véhicules et incidents

## 📊 Monitoring

- Logs détaillés des analyses
- Métriques de performance
- Health check endpoint
- Temps de traitement des requêtes