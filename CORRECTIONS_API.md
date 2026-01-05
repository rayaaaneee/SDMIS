# Adaptations Java pour l'API SDMIS

## Modifications apportées au simulateur Java

### 1. Corrections du client API (ApiClient.java)

#### Création d'incidents
- ✅ **Format JSON corrigé** : Utilise le format `CreateIncidentDto` attendu par l'API
- ✅ **Mapping des types** : Ajout d'une méthode `mapTypeToId()` pour convertir les types textuels en IDs de la BDD
- ✅ **Gestion des erreurs améliorée** : Lecture des messages d'erreur détaillés

#### Gestion des positions
- ✅ **Nouvelles méthodes** :
  - `getLatestVehiclePositions()` - Récupère les dernières positions
  - `getVehiclesWithPositions()` - Récupère véhicules avec positions
  - `initializeVehiclePositions()` - Initialise les positions en BDD

#### Mise à jour des incidents
- ✅ **Format Map** : Utilise le format Map attendu par l'API pour les mises à jour

### 2. Améliorations du simulateur (ModernSimulatorFrame.java)

#### Chargement des données
- ✅ **Stratégie double** : Essaie d'abord `/vehicules/with-positions`, puis fallback sur `/positions/latest`
- ✅ **Parsing amélioré** : Gestion des formats JSON complexes de l'API
- ✅ **Méthodes utilitaires** : `extractDoubleValue()`, `extractIntValue()`, `extractStringValue()`

#### Gestion des incidents
- ✅ **Parsing robuste** : Gère le format complet des incidents avec `typeIncident`
- ✅ **Filtrage intelligent** : Exclut automatiquement les incidents traités/terminés
- ✅ **Affichage enrichi** : Montre le type d'incident dans la liste déroulante

#### Initialisation
- ✅ **Auto-initialisation** : Appelle automatiquement `initializeVehiclePositions()` au démarrage

### 3. Mapping des types d'incidents

Le simulateur mappe automatiquement les types textuels vers les IDs de la BDD :

```java
INCENDIE/FEU → 1 (Feu Appartement)
URGENCE_MEDICALE/MALAISE/SAP → 2 (Malaise Cardiaque)  
ACCIDENT/ROUTIER → 3 (Accident Route)
TECHNIQUE/CHIMIQUE → 4 (Fuite Produit Chimique)
```

### 4. Formats JSON gérés

#### Création d'incident
```json
{
  "type_incident_id": 1,
  "latitude": 45.7640,
  "longitude": 4.8357,
  "gravite": 3,
  "description": "Description"
}
```

#### Mise à jour d'incident
```json
{
  "gravite": 4,
  "statut": "EN_COURS"
}
```

#### Position de véhicule
```json
{
  "vehiculeId": 1,
  "latitude": 45.7640,
  "longitude": 4.8357
}
```

### 5. Gestion des erreurs

- ✅ **Messages détaillés** : Lecture et affichage des erreurs de l'API
- ✅ **Fallbacks** : Stratégies de récupération en cas d'échec
- ✅ **Logging amélioré** : Messages de debug plus informatifs

## Utilisation

### Démarrage
1. Lancer l'API : `docker-compose up -d`
2. Compiler le simulateur : `cd simulation/Simul_sdm && javac -cp . src/fr/cpe/sdmis/sim/**/*.java`
3. Lancer : `java -cp src fr.cpe.sdmis.sim.App`

### Fonctionnalités testées
- ✅ Création d'incidents → Sauvegardés en BDD
- ✅ Mise à jour des positions → Historique en BDD  
- ✅ Chargement des données existantes
- ✅ Gestion des incidents (modification, suppression)

## Notes techniques

- **Pas de modification de l'API** : Seul le code Java a été adapté
- **Compatibilité** : Fonctionne avec la structure BDD existante
- **Parsing JSON basique** : Évite les dépendances externes
- **Robustesse** : Gestion des cas d'erreur et formats inattendus