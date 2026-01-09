# Guide - Trajectoires Routières et Affectation Intelligente

## 🛣️ Nouvelles Fonctionnalités Implémentées

### 1. Calcul de Trajectoires Réelles
- **API Google Directions** : Utilise les vraies routes, pas les lignes droites
- **Informations complètes** : Distance, temps de trajet, itinéraire optimisé
- **Évitement intelligent** : Prend en compte le trafic et les restrictions
- **Affichage visuel** : Polylines colorées sur la carte

### 2. Dialog d'Affectation Avancé
- **Comparaison de véhicules** : Calcul automatique des temps d'arrivée
- **Sélection optimale** : Aide à choisir le meilleur véhicule
- **Aperçu temps réel** : Distance et durée avant affectation
- **Interface intuitive** : Boutons "Calculer" et "Affecter"

### 3. Affichage Multi-Routes
- **Couleurs différenciées** : Chaque véhicule a sa couleur de route
- **Gestion simultanée** : Plusieurs trajectoires en même temps
- **Nettoyage automatique** : Suppression des anciennes routes

## 🚀 Comment Utiliser

### Méthode 1 : Affectation avec Trajectoire
1. **Créer un incident** (FAB rouge ou clic carte)
2. **Créer/placer des véhicules** (FAB bleu + placement)
3. **Cliquer "🛣️ Route"** sur un incident dans la sidebar
4. **Calculer les itinéraires** pour chaque véhicule disponible
5. **Comparer** les temps d'arrivée et distances
6. **Affecter** le véhicule optimal
7. **Voir la trajectoire** s'afficher sur la carte

### Méthode 2 : Calcul Rapide
1. Incident existant → Bouton "🛣️ Route"
2. Dialog s'ouvre avec véhicules disponibles
3. Clic "Calculer" sur un véhicule
4. Voir immédiatement : distance + temps
5. Clic "Affecter" si satisfait

## 🔧 Fonctionnalités Techniques

### API Google Directions
```javascript
// Configuration automatique
{
  travelMode: DRIVING,
  unitSystem: METRIC,
  avoidHighways: false,
  avoidTolls: false,
  optimizeWaypoints: true
}
```

### Informations Calculées
- **Distance** : "2.5 km" (texte + valeur numérique)
- **Durée** : "8 min" (texte + valeur en secondes)
- **Polyline** : Points GPS pour affichage carte
- **Directions** : Instructions détaillées (si nécessaire)

### Gestion des Routes
```javascript
// Hook useRoutes
const { 
  routes,                    // Toutes les routes actives
  calculateRoute,            // Calculer nouvelle route
  addRoute,                  // Ajouter à l'affichage
  removeRoutesByVehicle,     // Nettoyer par véhicule
  clearAllRoutes            // Tout effacer
} = useRoutes();
```

## 🎨 Interface Utilisateur

### Boutons dans Incidents Sidebar
- **"Affect"** (rouge) : Affectation classique (existant)
- **"🛣️ Route"** (bleu) : Affectation avec trajectoire (nouveau)

### Dialog d'Affectation
- **Liste véhicules** avec positions actuelles
- **Bouton "Calculer"** → Appel Google Directions
- **Chips colorés** : Distance (bleu) + Temps (violet)
- **Bouton "Affecter"** → Validation finale

### Affichage Carte
- **Polylines colorées** : Rouge, Bleu, Vert, Orange...
- **Marqueurs préservés** : Incidents, véhicules, casernes
- **Superposition harmonieuse** : Routes + éléments existants

## 🧪 Test Sans API Backend

Même sans API, vous pouvez tester :
- ✅ **Calcul de trajectoires** (Google Directions fonctionne)
- ✅ **Affichage des routes** sur la carte
- ✅ **Interface d'affectation** complète
- ✅ **Comparaison de véhicules** avec temps réels

## 📍 Scénarios de Test

### Scénario 1 : Incident Centre-Ville
```
Incident: 45.764043, 4.835659 (Bellecour)
Véhicules:
- FPT-001: 45.760696, 4.856373 (Part-Dieu) → ~3.2km, 12min
- VSAV-001: 45.774685, 4.831435 (Croix-Rousse) → ~2.1km, 8min
Résultat: VSAV plus proche et plus rapide
```

### Scénario 2 : Incident Périphérie
```
Incident: 45.740070, 4.818237 (Confluence)
Véhicules multiples → Calcul automatique des meilleures routes
Prise en compte du trafic temps réel
```

## 🔄 Intégration Future

### Phase 4 : Animation Temps Réel
```javascript
// Animation du véhicule le long de la route
animateVehicleAlongRoute(vehicle, route, {
  speed: 50, // km/h
  onProgress: (position, progress) => {
    updateVehicleMarker(vehicle.id, position);
    updateProgressBar(progress);
  },
  onArrival: () => {
    setIncidentStatus('EN_COURS');
    showNotification('Véhicule arrivé sur les lieux');
  }
});
```

### Phase 5 : Optimisation Multi-Véhicules
```javascript
// Affectation optimale automatique
const optimalAssignment = await optimizeMultiVehicleAssignment({
  incidents: activeIncidents,
  vehicles: availableVehicles,
  constraints: { maxDistance: 10000, maxTime: 900 }
});
```

## 🎯 Résultat

Avec cette implémentation, vous avez maintenant :
- ✅ **Trajectoires réelles** avec Google Directions
- ✅ **Affectation intelligente** basée sur les temps de trajet
- ✅ **Interface intuitive** pour comparer les options
- ✅ **Affichage visuel** des routes sur la carte
- ✅ **Base solide** pour l'animation et l'optimisation

**Le système SDMIS dispose maintenant d'un moteur de décision géographique complet !** 🎯

## 🚀 Prochaines Étapes

1. **Tester** l'affectation avec trajectoires
2. **Ajuster** les couleurs et l'affichage selon vos préférences  
3. **Intégrer** avec le moteur de décision backend (si disponible)
4. **Ajouter** l'animation des véhicules en déplacement
5. **Optimiser** pour les affectations multiples simultanées