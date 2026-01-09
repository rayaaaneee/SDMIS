# Guide - Gestion Réaliste des Véhicules SDMIS

## 🚒 Système de Gestion Réaliste Implémenté

### 1. Statuts des Véhicules
- **🏠 CASERNE** : Véhicule en caserne, prêt à partir
- **🚓 PATROUILLE** : Véhicule en patrouille dans la zone
- **🚨 EN_ROUTE** : Véhicule en route vers un incident
- **🔥 SUR_INTERVENTION** : Véhicule sur les lieux d'intervention
- **🔧 MAINTENANCE** : Véhicule indisponible (maintenance/réparation)

### 2. Gestion par Caserne
- **Clic sur caserne** → Dialog de gestion des véhicules
- **Vue d'ensemble** : Statistiques par statut
- **Actions par véhicule** : Patrouille, retour, maintenance
- **Position automatique** : Véhicules positionnés selon leur caserne

### 3. Mode Patrouille Interactif
- **Sortie en patrouille** : Clic sur ▶️ puis positionnement sur carte
- **Retour caserne** : Clic sur 🏠 pour ramener le véhicule
- **Position dynamique** : Coordonnées GPS mises à jour en temps réel

## 🎮 Comment Utiliser

### Étape 1 : Créer des Véhicules dans les Casernes
1. **Cliquez sur FAB bleu** (🚗) pour créer un véhicule
2. **Sélectionnez une caserne** d'affectation
3. **Choisissez le type** (FPT, EPA, VSAV, CCF)
4. **Le véhicule apparaît** automatiquement en statut CASERNE

### Étape 2 : Gérer une Caserne
1. **Cliquez sur une caserne** (marqueur 🏢) sur la carte
2. **Dialog s'ouvre** avec tous les véhicules de cette caserne
3. **Voir les statistiques** : En caserne, patrouille, mission, maintenance

### Étape 3 : Mettre un Véhicule en Patrouille
1. **Dans le dialog caserne**, cliquez sur ▶️ (Patrouille)
2. **Mode patrouille activé** : Bandeau vert + curseur crosshair
3. **Cliquez sur la carte** pour positionner le véhicule
4. **Véhicule passe** en statut PATROUILLE

### Étape 4 : Affecter à un Incident
1. **Créez un incident** (FAB rouge)
2. **Cliquez "🛣️ Route"** sur l'incident
3. **Seuls les véhicules** CASERNE et PATROUILLE sont disponibles
4. **Calculez les trajectoires** et affectez le meilleur

## 🔧 Actions Disponibles

### Dans le Dialog Caserne
| Bouton | Action | Condition |
|--------|--------|-----------|
| ▶️ | Mettre en patrouille | Véhicule en CASERNE |
| 🏠 | Retour caserne | Véhicule en PATROUILLE |
| 🔧 | Maintenance | Véhicule CASERNE ou PATROUILLE |

### Transitions de Statut Automatiques
```
CASERNE → PATROUILLE (manuel)
PATROUILLE → EN_ROUTE (affectation incident)
EN_ROUTE → SUR_INTERVENTION (arrivée sur les lieux)
SUR_INTERVENTION → CASERNE (fin intervention)
* → MAINTENANCE (manuel)
```

## 🎯 Scénario de Test Complet

### 1. Préparation
```
1. Créer 2-3 véhicules dans différentes casernes
2. Vérifier qu'ils sont tous en statut CASERNE
3. Cliquer sur une caserne pour voir la gestion
```

### 2. Mise en Patrouille
```
1. Clic caserne → Dialog ouvert
2. Clic ▶️ sur un véhicule → Mode patrouille
3. Clic carte → Véhicule positionné en patrouille
4. Vérifier changement de statut et position
```

### 3. Affectation Réaliste
```
1. Créer incident
2. Clic "🛣️ Route" → Dialog affectation
3. Voir seulement véhicules disponibles (CASERNE + PATROUILLE)
4. Calculer trajectoires → Affecter optimal
5. Véhicule passe EN_ROUTE → Trajectoire affichée
```

## 🔄 Cycle de Vie Réaliste

### Véhicule Type : FPT-001
```
08:00 - CASERNE (Caserne Centre)
08:30 - PATROUILLE (Zone Bellecour) ← Manuel
10:15 - EN_ROUTE (Incident #123) ← Affectation
10:25 - SUR_INTERVENTION (Sur les lieux)
11:45 - CASERNE (Retour automatique)
14:00 - MAINTENANCE (Révision) ← Manuel
16:00 - CASERNE (Fin maintenance)
```

## 🎨 Interface Utilisateur

### Indicateurs Visuels
- **Bandeau vert** : Mode patrouille actif
- **Curseur crosshair** : Positionnement en cours
- **Couleurs véhicules** : Selon type ET statut
- **Chips colorés** : Statut dans la sidebar

### Dialog Caserne
- **En-tête** : Nom caserne + coordonnées
- **Statistiques** : Compteurs par statut
- **Sections** : Véhicules groupés par statut
- **Actions** : Boutons contextuels par véhicule

## 🚀 Avantages du Système

### 1. Réalisme Opérationnel
- **Workflow authentique** : Comme dans une vraie caserne
- **Gestion des ressources** : Visibilité sur la disponibilité
- **Planification** : Anticipation des besoins

### 2. Interface Intuitive
- **Clic caserne** : Accès direct à la gestion
- **Actions contextuelles** : Boutons selon le statut
- **Feedback visuel** : Statuts et positions clairs

### 3. Intégration Trajectoires
- **Véhicules disponibles** : Filtrage automatique
- **Positions réelles** : Calculs précis des trajets
- **Optimisation** : Choix du véhicule optimal

## 🔮 Évolutions Futures

### Phase 4 : Animation Temps Réel
```javascript
// Animation véhicule en déplacement
animateVehicleMovement(vehicle, route, {
  onProgress: (position) => updateVehiclePosition(position),
  onArrival: () => setVehicleStatus('SUR_INTERVENTION')
});
```

### Phase 5 : IA de Gestion
```javascript
// Suggestions automatiques
const suggestions = await analyzeOptimalPatrolling({
  incidents: recentIncidents,
  vehicles: availableVehicles,
  zones: riskZones
});
```

## 🎯 Résultat

Avec cette implémentation, vous avez maintenant :
- ✅ **Gestion réaliste** des véhicules par caserne
- ✅ **Statuts opérationnels** avec transitions logiques
- ✅ **Mode patrouille** interactif avec positionnement
- ✅ **Interface intuitive** pour les opérateurs
- ✅ **Intégration parfaite** avec les trajectoires

**Le système SDMIS dispose maintenant d'une gestion véhicules digne d'un vrai centre de secours !** 🚒🎯