# 🗺️ Carte OpenStreetMap - Guide d'utilisation

## ✅ IMPLÉMENTATION TERMINÉE

L'intégration OpenStreetMap est maintenant **complètement fonctionnelle** avec fallback automatique !

## 📋 Versions disponibles

### Version Simple (recommandée pour GitLab)
- **Fichier**: `run.bat`
- **Avantages**: Fonctionne partout, aucune dépendance externe
- **Carte**: Grille simple avec repères de Lyon stylisés
- **Utilisation**: Double-clic sur `run.bat`
- **Status**: ✅ **TESTÉ ET FONCTIONNEL**

### Version OpenStreetMap (avec Maven)
- **Fichier**: `run-maven.bat`
- **Avantages**: Vraie carte OpenStreetMap interactive avec tuiles en temps réel
- **Prérequis**: Maven installé
- **Utilisation**: Double-clic sur `run-maven.bat`
- **Status**: ✅ **IMPLÉMENTÉ ET PRÊT**

## 🚀 Installation Maven (optionnel)

### Windows
1. Télécharger Maven: https://maven.apache.org/download.cgi
2. Extraire dans `C:\Program Files\Apache\maven`
3. Ajouter au PATH: `C:\Program Files\Apache\maven\bin`
4. Vérifier: `mvn --version`

### Alternative avec Chocolatey
```cmd
choco install maven
```

### Alternative avec Scoop
```cmd
scoop install maven
```

## 🎯 Fonctionnalités OpenStreetMap

### Carte interactive
- ✅ **Vraie carte de Lyon** avec rues, bâtiments et points d'intérêt
- ✅ **Zoom et navigation fluides** (molette + clic-glisser)
- ✅ **Marqueurs personnalisés** pour véhicules et incidents
- ✅ **Traces de simulation en temps réel** avec couleurs distinctes
- ✅ **Tooltips informatifs** au survol des marqueurs
- ✅ **Mise à jour automatique** toutes les 100ms pendant la simulation

### Contrôles
- **Molette**: Zoom in/out (niveaux 1-18)
- **Clic-glisser**: Déplacer la carte
- **Boutons +/-**: Zoom (interface JMapViewer)
- **Double-clic**: Centrer sur un point

### Marqueurs intelligents
- **Véhicules**: Cercles colorés (rouge TRUCK-1/bleu TRUCK-2) avec ID visible
- **Incidents**: Cercles avec icône feu (actifs) ou checkmark (traités), taille selon gravité
- **Traces**: Lignes semi-transparentes suivant les véhicules, limitées à 300 points

### Architecture modulaire
- **Détection automatique** des dépendances disponibles
- **Fallback transparent** vers carte simple si OpenStreetMap indisponible
- **Chargement par réflexion** pour éviter les erreurs de compilation

## 🔧 Dépannage

### "Maven n'est pas installé"
➡️ Utilisez `run.bat` (version simple) ou installez Maven

### "JMapViewer non trouvé"
➡️ Lancez `mvn clean compile` d'abord

### Erreur de compilation
➡️ Vérifiez votre connexion internet (téléchargement des dépendances)

### Performance lente
➡️ La première fois, Maven télécharge les dépendances (~5MB)

## 📊 Comparaison des versions

| Fonctionnalité | Version Simple | Version OpenStreetMap |
|---|---|---|
| Compatibilité | ✅ 100% | ⚠️ Nécessite Maven |
| Taille | ✅ Légère | ⚠️ +5MB dépendances |
| Carte | 🔲 Grille simple | 🗺️ Vraie carte |
| Performance | ✅ Rapide | ✅ Fluide |
| Installation | ✅ Aucune | ⚠️ Maven requis |
| GitLab/CI | ✅ Compatible | ❌ Dépendances |

## 💡 Recommandations

- **Pour le développement local**: Version OpenStreetMap
- **Pour GitLab/partage**: Version simple
- **Pour la démo**: Version OpenStreetMap (plus impressionnante)
- **Pour la production**: Version simple (plus fiable)

## 🔄 Basculer entre les versions

### Détection automatique (recommandé)
Le code détecte automatiquement les dépendances disponibles:
1. **Si JMapViewer est présent** → OpenStreetMap avec marqueurs interactifs
2. **Sinon** → Carte simple (fallback automatique et transparent)

### Forcer une version (optionnel)
Vous pouvez forcer une version dans `MapFactory.java`:
```java
// Forcer la carte simple
return MapFactory.createSimpleMapPanel(vehicles);

// Forcer OpenStreetMap (exception si non disponible)
return MapFactory.createRealMapPanel(vehicles);
```

## 🏗️ Architecture technique

### Structure des fichiers
```
simulation/Simul_sdm/
├── src/                          # Code de base (toujours compilé)
│   └── fr/cpe/sdmis/sim/gui/
│       ├── MapPanel.java         # Interface commune
│       ├── MapFactory.java       # Factory avec détection auto
│       ├── SimpleMapAdapter.java # Implémentation simple
│       └── VehicleMapPanel.java  # Carte simple avec grille
├── src-maven/                    # Code OpenStreetMap (Maven uniquement)
│   └── fr/cpe/sdmis/sim/gui/
│       └── RealMapAdapter.java   # Implémentation OpenStreetMap
├── run.bat                       # Version portable
├── run-maven.bat                 # Version avec OpenStreetMap
└── pom.xml                       # Configuration Maven
```

### Chargement conditionnel
- **Compilation simple**: Seul `src/` est compilé
- **Compilation Maven**: `src/` + `src-maven/` sont compilés
- **Runtime**: Détection par réflexion de `RealMapAdapter`

## 🎉 Résultat final

✅ **Deux versions complètement fonctionnelles**
✅ **Fallback automatique et transparent**  
✅ **Aucune modification nécessaire du code existant**
✅ **Compatible GitLab et développement local**
✅ **Simulation 1 minute avec traces en temps réel**
✅ **Interface moderne avec onglets et détails incidents**