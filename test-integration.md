# Test d'intégration SDMIS

## Améliorations implémentées

### 1. ✅ Positions des véhicules dans l'API
- Route `/api/vehicules` retourne maintenant les véhicules avec leurs dernières positions
- Route `/api/vehicules/raw` pour le format brut sans positions
- Positions automatiquement incluses dans la réponse JSON

### 2. ✅ Sélection d'incidents avec zoom
- Sélectionner un incident dans la liste → zoom automatique sur l'incident
- Mise à jour automatique des champs de coordonnées
- Indicateur visuel avec emoji 🎯

### 3. ✅ Sélection du type d'incident
- Dropdown pour choisir le type : INCENDIE, URGENCE_MEDICALE, ACCIDENT, TECHNIQUE
- Mapping automatique vers les IDs de la base de données

### 4. ✅ Appel de renforts amélioré
- Augmente automatiquement la gravité de l'incident
- Met à jour le statut à "EN_COURS"
- Trouve le véhicule le plus proche
- Affichage avec emoji 🚨

### 5. ✅ Chargement des positions au démarrage
- Récupère automatiquement les dernières positions depuis l'API
- Met à jour les véhicules avec leurs noms radio depuis la BDD
- Fallback en cas d'erreur

## Tests à effectuer

### Test 1: Positions des véhicules
```bash
# 1. Démarrer l'API
docker-compose up -d

# 2. Tester avec Postman/curl
curl http://localhost:8081/api/vehicules
# Doit retourner les véhicules avec lastPosition

# 3. Mettre à jour une position
curl -X POST http://localhost:8081/api/vehicules/1/position \
  -H "Content-Type: application/json" \
  -d '{"vehiculeId": 1, "latitude": 45.7655, "longitude": 4.8365}'

# 4. Vérifier la mise à jour
curl http://localhost:8081/api/vehicules
```

### Test 2: Simulateur Java
```bash
# 1. Compiler et lancer
cd simulation/Simul_sdm
./run.bat

# 2. Vérifier le chargement des positions au démarrage
# 3. Créer un incident avec type sélectionné
# 4. Sélectionner l'incident → vérifier le zoom
# 5. Appeler des renforts → vérifier l'augmentation de gravité
```

### Test 3: Intégration complète
1. **Créer incident** dans le simulateur → vérifier en BDD
2. **Déplacer véhicule** → vérifier l'historique des positions
3. **Fermer/rouvrir** le simulateur → vérifier le rechargement des positions
4. **Sélectionner incident** → vérifier le zoom et mise à jour des champs
5. **Appeler renforts** → vérifier la mise à jour en BDD

## Format JSON attendu

### Véhicules avec positions
```json
[
  {
    "id": 1,
    "immatriculation": "AB-123-CD",
    "nomRadio": "FPT-CONF",
    "statut": "CASERNE",
    "disponibilite": true,
    "capaciteEau": 3000,
    "lastPosition": {
      "id": 1,
      "vehiculeId": 1,
      "latitude": 45.7640,
      "longitude": 4.8357,
      "timestamp": "2025-12-13T12:00:00"
    }
  }
]
```

### Incidents
```json
[
  {
    "id": 1,
    "typeIncident": {
      "id": 1,
      "nom": "Feu Appartement",
      "categorie": "INCENDIE"
    },
    "description": "Test incident",
    "statut": "SIGNALE",
    "gravite": 3,
    "latitude": 45.7640,
    "longitude": 4.8357
  }
]
```

## Résolution des problèmes

### Problème: "ID Type Incident invalide"
**Solution**: Recréer la BDD avec les données de seed
```bash
docker-compose down
docker-compose up -d
```

### Problème: Positions non chargées
**Vérification**: 
1. API accessible sur http://localhost:8081
2. Route `/api/vehicules` retourne les positions
3. Données de seed présentes en BDD

### Problème: Zoom ne fonctionne pas
**Vérification**:
1. Incident sélectionné dans la liste
2. Coordonnées valides
3. MapPanel implémente la méthode zoom()