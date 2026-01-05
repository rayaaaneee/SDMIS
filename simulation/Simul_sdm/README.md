# Simulateur de Camions SDMIS

## Description
Simulateur graphique de camions avec interface Swing permettant de visualiser et contrôler des véhicules sur une carte géographique. Le simulateur est connecté à la base de données PostgreSQL et enregistre les positions en temps réel via l'API REST.

## Fonctionnalités
- Visualisation de camions sur une carte avec coordonnées géographiques (longitude/latitude)
- Contrôle de position des véhicules avec validation des coordonnées
- Sauvegarde automatique des positions dans la base de données
- Zoom et navigation sur la carte
- Interface graphique adaptée aux coordonnées géographiques
- Connexion temps réel avec l'API SDMIS

## Utilisation

### Lancement rapide
Double-cliquez sur `run.bat` pour compiler et lancer le simulateur.

### Lancement manuel
```bash
# Compilation
"C:\Program Files\JetBrains\IntelliJ IDEA Community Edition 2024.3\jbr\bin\javac.exe" -d build src\fr\cpe\sdmis\sim\*.java src\fr\cpe\sdmis\sim\gui\*.java src\fr\cpe\sdmis\sim\model\*.java

# Exécution
"C:\Program Files\JetBrains\IntelliJ IDEA Community Edition 2024.3\jbr\bin\java.exe" -cp build fr.cpe.sdmis.sim.App
```

## Interface
- **Panneau de contrôle** : Sélection du véhicule et modification des coordonnées longitude/latitude
- **Carte** : Visualisation des véhicules avec axes géographiques et coordonnées en degrés
- **Navigation** : Boutons de zoom (+/-) et de déplacement (↑↓←→)
- **Validation** : Contrôle des limites géographiques (longitude: -180°/+180°, latitude: -90°/+90°)

## Base de données
Le simulateur utilise les tables existantes :
- `vehicule` : Informations des véhicules (id, type, disponibilite, statut)
- `vehicule_position` : Historique des positions (vehicule_id, longitude, latitude, timestamp)

## Coordonnées par défaut
Les véhicules sont initialisés avec des coordonnées autour de Lyon, France :
- TRUCK-1 : 4.8357°, 45.7640°
- TRUCK-2 : 4.8400°, 45.7680°

## Structure du projet
```
src/
├── fr/cpe/sdmis/sim/
│   ├── App.java              # Point d'entrée
│   ├── gui/
│   │   ├── SimulatorFrame.java   # Fenêtre principale
│   │   ├── MapPanel.java         # Panneau de carte
│   │   └── ControlPanel.java     # Panneau de contrôle
│   └── model/
│       ├── Vehicle.java          # Modèle de véhicule
│       └── GeoPoint.java         # Point géographique
```