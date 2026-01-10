# Guide - Placement et Gestion des Véhicules sur la Carte

## 🎯 Nouvelles Fonctionnalités Implémentées

### 1. Placement Interactif des Véhicules
- **Drag & Drop** : Glissez-déposez directement les véhicules sur la carte
- **Mode Placement** : Cliquez sur un véhicule puis sur la carte pour le repositionner
- **Bouton Mode Placement** : Troisième FAB (bleu) pour activer/désactiver le mode

### 2. Sidebar de Gestion des Véhicules
- **Liste complète** : Tous les véhicules avec leur statut
- **Véhicules disponibles/indisponibles** : Séparation visuelle
- **Positionnement rapide** : Bouton 📍 pour chaque véhicule
- **Sélection** : Clic pour centrer la carte sur un véhicule

### 3. Indicateurs Visuels
- **Curseur crosshair** : En mode placement
- **Notification mode actif** : Bandeau orange en haut à gauche
- **Véhicule sélectionné** : Surbrillance dans la sidebar
- **Couleurs par statut** : Rouge/Vert selon disponibilité

## 🚀 Comment Utiliser

### Méthode 1 : Drag & Drop Direct
1. Cliquez et maintenez sur un véhicule (marqueur sur la carte)
2. Glissez vers la nouvelle position
3. Relâchez pour confirmer
4. ✅ Position mise à jour automatiquement

### Méthode 2 : Mode Placement
1. Cliquez sur le bouton 📍 (FAB bleu) ou sur un véhicule dans la sidebar
2. Le mode placement s'active (curseur crosshair + bandeau orange)
3. Cliquez sur la carte à la nouvelle position souhaitée
4. ✅ Véhicule repositionné et mode désactivé

### Méthode 3 : Via la Sidebar
1. Cliquez sur "Véhicules (X)" en bas à gauche
2. Dans la liste, cliquez sur l'icône 📍 d'un véhicule
3. Mode placement activé pour ce véhicule
4. Cliquez sur la carte pour positionner

## 🔧 Fonctionnalités Techniques

### API Endpoints Utilisés
```
PUT /api/vehicles/{id}/coordinates
{
  "latitude": 45.764043,
  "longitude": 4.835659
}
```

### Hooks Créés
- **`useVehiclePositions`** : Gestion des positions (update, create, init)
- **`VehiclesSidebar`** : Composant de gestion des véhicules

### États de l'Interface
- `vehiclePlacementMode` : Mode placement actif/inactif
- `selectedVehicleForPlacement` : Véhicule sélectionné pour placement
- Curseur et indicateurs visuels dynamiques

## 🎮 Test Sans API

Même sans API backend, vous pouvez tester :
- ✅ Interface de placement (mode, curseur, indicateurs)
- ✅ Sidebar des véhicules (si données en cache)
- ✅ Drag & drop visuel (sans sauvegarde)
- ✅ Sélection et navigation

## 🔄 Intégration Future

Cette implémentation prépare parfaitement :

### Phase 3 : Affectation avec Trajectoires
```javascript
// Lors de l'affectation d'un véhicule à un incident
const vehiclePosition = { lat: vehicle.latitude, lng: vehicle.longitude };
const incidentPosition = { lat: incident.latitude, lng: incident.longitude };

// Calcul de trajectoire avec le moteur de décision
const route = await calculateRoute(vehiclePosition, incidentPosition);
displayRouteOnMap(route);
```

### Phase 4 : Animation en Temps Réel
```javascript
// Animation du véhicule le long de la trajectoire
animateVehicleMovement(vehicle, route, {
  duration: estimatedTime,
  onUpdate: (position) => updateVehicleMarker(vehicle.id, position),
  onComplete: () => setVehicleStatus(vehicle.id, 'SUR_INTERVENTION')
});
```

## 📍 Positions de Test Recommandées

Pour tester le placement, voici des coordonnées intéressantes autour de Lyon :

- **Centre-ville** : 45.764043, 4.835659
- **Part-Dieu** : 45.760696, 4.856373
- **Bellecour** : 45.757772, 4.831435
- **Confluence** : 45.740070, 4.818237
- **Croix-Rousse** : 45.774685, 4.831435

## 🎯 Résultat

Avec cette implémentation, vous avez maintenant :
- ✅ Placement libre des véhicules sur la carte
- ✅ Interface intuitive de gestion
- ✅ Base solide pour les trajectoires
- ✅ Préparation pour l'affectation automatique

**Prêt pour la Phase 3 : Moteur de Décision et Trajectoires !** 🚀