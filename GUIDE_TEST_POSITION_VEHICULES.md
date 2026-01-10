# Guide de Test - Position Automatique des Véhicules

## 🚒 Problème Résolu

**Avant** : Véhicules créés sans position GPS → N'apparaissent pas sur la carte
**Maintenant** : Véhicules héritent automatiquement de la position de leur caserne

## 🧪 Test de Création de Véhicule

### Étape 1 : Créer un Véhicule
1. **Cliquez FAB bleu** (🚗)
2. **Sélectionnez une caserne** dans la liste
3. **Choisissez le type** (ex: VSAV pour test malaise)
4. **Cochez "Véhicule médicalisé"** si VSAV
5. **Observez l'aperçu** : Position initiale = coordonnées de la caserne
6. **Cliquez "Créer le véhicule"**

### Résultat Attendu
- ✅ **Véhicule apparaît** immédiatement sur la carte
- ✅ **Position = caserne** (même coordonnées)
- ✅ **Statut = CASERNE** (prêt à partir)
- ✅ **Disponible** pour affectation

## 🔧 Correction des Véhicules Existants

### Si Véhicules Sans Position
1. **Ouvrez sidebar véhicules** (bouton "Véhicules" en bas à gauche)
2. **Alerte orange** apparaît : "X véhicule(s) sans position GPS"
3. **Cliquez "Corriger"** → Positions automatiquement fixées
4. **Véhicules apparaissent** sur la carte à leur caserne

## 🎯 Test Complet Malaise

### Préparation Rapide (2 minutes)
```
1. Créer VSAV-001 (médicalisé) dans Caserne A
2. Créer FPT-001 (non médicalisé) dans Caserne B  
3. Vérifier que les 2 véhicules apparaissent sur la carte
4. Mettre VSAV-001 en patrouille (plus loin de l'incident)
5. Garder FPT-001 en caserne (plus proche de l'incident)
```

### Test de l'Algorithme
```
1. Créer incident "🤒 Malaise" au centre
2. Clic "🛣️ Route" → Dialog d'affectation
3. Calculer trajets pour les 2 véhicules
4. Vérifier que VSAV-001 est recommandé (badge vert)
5. Raison : "🏥 Véhicule médicalisé - PARFAIT pour urgence médicale"
```

## 📍 Positions de Test Recommandées

### Casernes Lyon (Exemples)
```
Caserne Centre : 45.764043, 4.835659
Caserne Part-Dieu : 45.760696, 4.856373  
Caserne Croix-Rousse : 45.774685, 4.831435
```

### Scénario Test
```
VSAV-001 → Caserne Croix-Rousse (médicalisé)
FPT-001 → Caserne Centre (non médicalisé)
Incident Malaise → Place Bellecour (45.757772, 4.831435)

Résultat : VSAV recommandé malgré distance plus grande
```

## ✅ Vérifications

### Création Véhicule
- [ ] Véhicule apparaît immédiatement sur la carte
- [ ] Position = position de la caserne sélectionnée
- [ ] Statut initial = CASERNE
- [ ] Disponible pour affectation

### Correction Automatique
- [ ] Alerte affichée pour véhicules sans position
- [ ] Bouton "Corriger" fonctionne
- [ ] Véhicules repositionnés à leur caserne
- [ ] Plus d'alerte après correction

### Test Algorithme
- [ ] Véhicule médicalisé prioritaire pour malaise
- [ ] Interface montre clairement la recommandation
- [ ] Calculs de trajets fonctionnent
- [ ] Affectation possible et trajectoire affichée

## 🎯 Résultat

Maintenant vous pouvez :
- ✅ **Créer des véhicules** qui apparaissent immédiatement
- ✅ **Tester l'algorithme** de sélection intelligente  
- ✅ **Corriger automatiquement** les véhicules sans position
- ✅ **Valider** que VSAV est choisi pour les malaises

**Le système fonctionne maintenant de bout en bout !** 🚒✨