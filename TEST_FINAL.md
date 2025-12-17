# Test Final - Positions des Véhicules

## 🎯 Objectif
Vérifier que les véhicules se déplacent correctement dans le simulateur et que leurs positions sont sauvegardées en base de données.

## 📋 Étapes de test

### 1. Vérifier l'API
```bash
# Tester l'API des véhicules
curl http://localhost:8081/api/vehicules
```
**Résultat attendu** : JSON avec véhicules ayant `latitude` et `longitude`

### 2. Lancer le simulateur
```bash
cd simulation/Simul_sdm
java -cp build fr.cpe.sdmis.sim.App
```

### 3. Vérifier le chargement initial
**Logs attendus dans la console** :
```
Véhicules récupérés depuis l'API : [{"id":1,"nomRadio":"FPT-CONF",...}]
Véhicule 1 - Nom radio depuis API: FPT-CONF
TRUCK-1 repositionné depuis API à : 4.819, 45.74
Véhicule 2 - Nom radio depuis API: EPA-ROCH
TRUCK-2 repositionné depuis API à : 4.85, 45.75
```

### 4. Test de déplacement automatique
1. **Sélectionner TRUCK-1** dans la dropdown
2. **Cliquer "Test déplacement"** (bouton orange)
3. **Vérifier** :
   - Message de confirmation avec nouvelles coordonnées
   - Véhicule se déplace sur la carte
   - Zoom automatique sur le véhicule

### 5. Test de déplacement manuel
1. **Sélectionner TRUCK-2**
2. **Modifier les coordonnées** :
   - Longitude : `4.8500`
   - Latitude : `45.7800`
3. **Cliquer "Mettre à jour position"**
4. **Vérifier** :
   - Véhicule se déplace
   - Message de statut vert
   - Logs de débogage

### 6. Vérifier la sauvegarde en BDD
```bash
# Tester l'historique des positions
curl http://localhost:8081/api/vehicules/positions
```
**Résultat attendu** : Positions sauvegardées avec timestamps

## 🔍 Débogage

### Si les véhicules ne bougent pas :

1. **Vérifier les logs** :
   ```
   Mise à jour position TRUCK-1 : 4.8500, 45.7800
   Position mise à jour pour TRUCK-1 : 4.8500°, 45.7800°
   Position après mise à jour : 4.8500, 45.7800
   ```

2. **Vérifier la carte** :
   - Utiliser la molette pour zoomer
   - Cliquer "Centrer sur véhicules"
   - Vérifier que les coordonnées sont dans la zone visible

3. **Vérifier l'API** :
   - L'API doit répondre sur http://localhost:8081
   - Les véhicules doivent avoir des coordonnées valides

### Coordonnées de test (Lyon) :
- **Zone centre** : Lon 4.83-4.85, Lat 45.75-45.77
- **Déplacements visibles** : ±0.01° (≈1km)
- **Déplacements fins** : ±0.001° (≈100m)

## ✅ Résultat attendu

Après un test réussi :
1. **Véhicules visibles** sur la carte aux bonnes positions
2. **Déplacements fluides** avec zoom automatique
3. **Positions sauvegardées** en base de données
4. **Interface réactive** avec messages de statut
5. **Logs détaillés** pour le débogage

## 🚀 Si tout fonctionne

Le simulateur est prêt ! Vous pouvez :
- Créer des incidents avec types sélectionnables
- Déplacer les véhicules en temps réel
- Appeler des renforts avec augmentation de gravité
- Zoomer sur les incidents sélectionnés
- Voir l'historique complet en base de données