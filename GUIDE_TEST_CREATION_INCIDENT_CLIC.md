# Guide de Test - Création d'Incident par Clic

## 🎯 Fonctionnalité Corrigée

**Problème** : Le clic sur la carte ne créait pas toujours l'incident au bon endroit
**Solution** : Logique simplifiée avec priorité à la création d'incident

## 🧪 Test de Création par Clic

### Méthode 1 : Clic Direct sur la Carte
1. **Assurez-vous** qu'aucun mode spécial n'est actif
2. **Observez l'indicateur** en haut à droite : "💡 Cliquez sur la carte pour créer un incident"
3. **Cliquez n'importe où** sur la carte
4. **Dialog s'ouvre** avec le titre "🚨 Nouvel incident à cet endroit"
5. **Coordonnées pré-remplies** avec la position cliquée
6. **Marqueur rouge temporaire** visible sur la carte

### Méthode 2 : FAB Rouge (Bouton)
1. **Cliquez sur le FAB rouge** (➕) en bas à gauche
2. **Dialog s'ouvre** avec coordonnées par défaut
3. **Modifiez les coordonnées** si nécessaire

## 🎮 Test Complet Scénario Malaise

### Étape 1 : Créer l'Incident
```
1. Clic sur la carte à Place Bellecour (centre Lyon)
2. Dialog s'ouvre → Coordonnées automatiques
3. Type: 🤒 Malaise
4. Gravité: 3 (élevé)
5. Description: "Personne inconsciente"
6. Créer l'incident
```

### Étape 2 : Vérifier la Position
```
✅ Incident apparaît exactement où vous avez cliqué
✅ Coordonnées correspondent au clic
✅ Marqueur rouge sur la carte
✅ Incident dans la sidebar "En cours"
```

### Étape 3 : Tester l'Affectation
```
1. Clic "🛣️ Route" sur l'incident
2. Véhicules disponibles listés
3. VSAV recommandé pour malaise
4. Calcul trajets depuis positions réelles
```

## 🔄 Modes de Fonctionnement

### Mode Normal (Par Défaut)
- **Indicateur** : "💡 Cliquez sur la carte pour créer un incident"
- **Clic carte** → Création d'incident
- **Curseur** : Normal

### Mode Placement Véhicule
- **Indicateur** : "🎯 Mode Placement Véhicule"
- **Clic carte** → Déplacement véhicule
- **Curseur** : Crosshair

### Mode Patrouille
- **Indicateur** : "🚓 Mode Patrouille"
- **Clic carte** → Positionnement patrouille
- **Curseur** : Crosshair

## 🎯 Priorités de Clic

```
1. Mode Placement Véhicule (si actif)
2. Mode Patrouille (si actif)  
3. Création d'Incident (par défaut)
```

## ✅ Vérifications

### Interface
- [ ] Indicateur visible selon le mode actif
- [ ] Titre dialog adapté selon origine (clic vs FAB)
- [ ] Coordonnées pré-remplies lors du clic
- [ ] Marqueur temporaire rouge visible

### Fonctionnalité
- [ ] Clic carte crée incident à la bonne position
- [ ] FAB rouge fonctionne toujours
- [ ] Modes spéciaux (placement/patrouille) prioritaires
- [ ] Retour au mode normal après action

### Workflow Complet
- [ ] Création incident par clic
- [ ] Incident visible sur carte et sidebar
- [ ] Affectation véhicule possible
- [ ] Algorithme de sélection fonctionne
- [ ] Trajectoire calculée et affichée

## 🚀 Test Rapide (30 secondes)

```
1. Clic n'importe où sur la carte
2. Type: Malaise → Créer
3. Clic "🛣️ Route" sur l'incident
4. Calculer trajets → Voir recommandation
5. Affecter véhicule → Voir trajectoire
```

## 🎯 Résultat Attendu

- ✅ **Clic intuitif** : Un clic = un incident à cet endroit
- ✅ **Position précise** : Coordonnées exactes du clic
- ✅ **Feedback visuel** : Marqueur temporaire + indicateurs
- ✅ **Workflow fluide** : Création → Affectation → Trajectoire

**La création d'incident par clic fonctionne maintenant parfaitement !** 🎯✨