# Test du mouvement des véhicules

## 🚛 Comment tester le déplacement des véhicules

### 1. Lancer le simulateur
```bash
cd simulation/Simul_sdm
./test-quick.bat
```

### 2. Vérifier le chargement initial
- Les véhicules doivent apparaître sur la carte
- Vérifier les logs dans la console :
  ```
  Véhicules récupérés depuis l'API : [{"id":1,"nomRadio":"FPT-CONF",...}]
  TRUCK-1 repositionné depuis API à : 4.819, 45.74
  TRUCK-2 repositionné depuis API à : 4.85, 45.75
  ```

### 3. Test automatique (RECOMMANDÉ)
1. **Sélectionner un véhicule** dans la dropdown
2. **Cliquer sur "Test déplacement"** (bouton orange)
3. **Vérifier** :
   - Message de confirmation avec nouvelles coordonnées
   - Véhicule se déplace sur la carte
   - Zoom automatique sur le véhicule
   - Logs dans la console

### 4. Test manuel
1. **Sélectionner un véhicule** (TRUCK-1 ou TRUCK-2)
2. **Modifier les coordonnées** dans les champs :
   - Longitude : `4.8400` (par exemple)
   - Latitude : `45.7700` (par exemple)
3. **Cliquer "Mettre à jour position"**
4. **Vérifier** :
   - Véhicule se déplace sur la carte
   - Zoom automatique
   - Message de statut vert

### 5. Vérification dans l'API
Tester avec Postman :
```http
GET http://localhost:8081/api/vehicules
```
Doit montrer les nouvelles positions.

## 🔍 Débogage

### Si les véhicules ne bougent pas :

1. **Vérifier les logs console** :
   ```
   Mise à jour position TRUCK-1 : 4.8400, 45.7700
   Position mise à jour pour TRUCK-1 : 4.8400°, 45.7700°
   Position après mise à jour : 4.8400, 45.7700
   ```

2. **Vérifier la carte** :
   - Utiliser la molette pour zoomer/dézoomer
   - Clic droit + glisser pour déplacer la vue
   - Cliquer "Centrer sur véhicules" pour recentrer

3. **Vérifier l'API** :
   - L'API doit être accessible sur http://localhost:8081
   - Tester : `curl http://localhost:8081/api/vehicules`

### Coordonnées de test recommandées (Lyon) :
- **Zone 1** : Longitude `4.8300` à `4.8500`, Latitude `45.7500` à `45.7800`
- **Zone 2** : Longitude `4.8000` à `4.9000`, Latitude `45.7000` à `45.8000`

### Boutons de navigation :
- **Centrer sur véhicules** : Recentre la vue sur tous les véhicules
- **Suivre véhicule** : Centre sur le véhicule sélectionné
- **Test déplacement** : Déplace automatiquement le véhicule
- **Molette souris** : Zoom avant/arrière
- **Clic + glisser** : Déplacer la vue

## ✅ Résultat attendu

Après un déplacement réussi :
1. **Véhicule visible** à la nouvelle position sur la carte
2. **Zoom automatique** sur le véhicule déplacé
3. **Message de statut** vert confirmant la mise à jour
4. **Position sauvegardée** en base de données (vérifiable via API)
5. **Logs détaillés** dans la console