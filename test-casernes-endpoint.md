# Test de l'endpoint des casernes

## Endpoint ajouté
- `GET /api/java-simul/casernes` - Récupère toutes les casernes depuis la BDD

## Format de réponse
```json
[
  {
    "caserneId": 1,
    "nom": "Caserne Centre",
    "lat": 45.74,
    "lon": 4.819,
    "capacite": 10
  }
]
```

## Test avec curl (une fois l'API démarrée)
```bash
curl -X GET "http://localhost:8081/api/java-simul/casernes" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Accept: application/json"
```

## Modifications apportées

### Backend (API Kotlin)
1. **JavaSimulMGAController.kt** - Ajout de l'endpoint `/casernes`
2. **Injection du CaserneRepository** dans le contrôleur
3. **Format JSON identique aux incidents** pour cohérence

### Frontend (Simulateur Java)  
1. **ApiClient.java** - Ajout de `getAllCasernes()` (même pattern que `getAllIncidents()`)
2. **ModernSimulatorFrame.java** - Ajout de `loadCasernesFromJson()` (même logique que les incidents)
3. **Système de fallback** vers l'ancienne méthode si la nouvelle échoue

## Fonctionnement
1. Le simulateur appelle `ApiClient.getAllCasernes()`
2. Cette méthode fait un GET sur `/java-simul/casernes`
3. Les casernes sont récupérées depuis la BDD via `CaserneRepository.findAll()`
4. Les données sont formatées exactement comme les incidents
5. Les casernes s'affichent automatiquement sur la carte comme points rouges

## Avantages
- ✅ **Même logique que les incidents** : récupération directe depuis la BDD
- ✅ **Format JSON cohérent** avec le reste de l'API simulateur
- ✅ **Système de fallback robuste** si l'API échoue
- ✅ **Réutilise l'infrastructure existante** sans modification du rendu
- ✅ **Parsing identique aux incidents** pour maintenir la cohérence du code

## Architecture
```
BDD (Caserne) → CaserneRepository → JavaSimulMGAController → ApiClient → ModernSimulatorFrame → VehicleMapPanel
```

Exactement la même chaîne que pour les véhicules et incidents.