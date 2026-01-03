# 🎯 PROJET GPS MICRO:BIT - GUIDE COMPLET

## 📁 Structure du projet

```
Projet_transversale/
│
├── 📂 Microbit_CPP/              # Firmwares micro:bit en C++ (avec chiffrement)
│   ├── microbit-1-gateway/       # Micro:bit #1 - Passerelle
│   │   ├── source/main.cpp
│   │   ├── module.json
│   │   ├── config.json
│   │   └── README.md
│   ├── microbit-2-receiver/      # Micro:bit #2 - Récepteur
│   │   ├── source/main.cpp
│   │   ├── module.json
│   │   ├── config.json
│   │   └── README.md
│   └── COMPILATION_INSTRUCTIONS.md
│
├── 📂 Microbit_JavaScript/       # Firmwares micro:bit en TypeScript (référence)
│   ├── microbit-1-passerelle.ts
│   ├── microbit-1-passerelle-DEBUG.ts
│   ├── microbit-2-recepteur.ts
│   ├── microbit-2-recepteur-avec-serie.ts
│   └── README.md
│
├── 📂 PC1_Java/                  # Applications Java PC #1 (émission)
│   ├── src/main/java/com/microbit/
│   │   ├── MicrobitLink.java
│   │   ├── Main.java
│   │   ├── TestSimple.java
│   │   ├── TestGPS.java
│   │   └── TestGPSIncendie.java ⭐
│   ├── pom.xml
│   ├── README.md
│   ├── LANCER_GPS_INCENDIE.bat   # Double-clic pour lancer
│   └── LANCER_TEST_SIMPLE.bat
│
└── 📂 PC2_Java/                  # Application Java PC #2 (réception)
    ├── src/main/java/com/microbit/
    │   ├── MicrobitLink.java
    │   └── Recepteur.java
    ├── pom.xml
    ├── README.md
    └── LANCER_RECEPTEUR.bat      # Double-clic pour lancer
```

## 🚀 DÉMARRAGE RAPIDE (3 étapes)

### ✅ Étape 1: Préparer les micro:bits

**Option A: Utiliser TypeScript avec MakeCode (RECOMMANDÉ - plus simple)**

1. Aller sur https://makecode.microbit.org/
2. Créer 2 projets séparés en suivant `Microbit_CPP/COMPILATION_INSTRUCTIONS.md`
3. Télécharger les 2 fichiers `.hex`
4. Glisser-déposer sur les micro:bits respectifs

**Option B: Utiliser C++ (avancé)**

Voir `Microbit_CPP/COMPILATION_INSTRUCTIONS.md`

### ✅ Étape 2: Lancer PC #2 (Récepteur) EN PREMIER

```powershell
# Sur le PC #2
cd PC2_Java
# Double-cliquer sur LANCER_RECEPTEUR.bat
# OU
mvn exec:java "-Dexec.mainClass=com.microbit.Recepteur"
```

**Port micro:bit #2**: COM4 (modifier dans code si différent)

### ✅ Étape 3: Lancer PC #1 (Émetteur)

```powershell
# Sur le PC #1
cd PC1_Java
# Double-cliquer sur LANCER_GPS_INCENDIE.bat
# OU
mvn exec:java "-Dexec.mainClass=com.microbit.TestGPSIncendie"
```

**Port micro:bit #1**: COM6 (modifier dans code si différent)

## 🎯 Workflow complet

```
┌─────────────────────────────────────────────────────────────┐
│                      SYSTÈME COMPLET                        │
└─────────────────────────────────────────────────────────────┘

PC #1 (TestGPSIncendie.java)
  └─> 🔥 Positions GPS incendie + 3 camions
       └─> USB série (115200 bauds)
            └─> Micro:bit #1 (Gateway)
                 └─> 🔐 Chiffrement XOR (clé 0x5A)
                      └─> 📡 Radio 2.4GHz (groupe 1)
                           └─> Micro:bit #2 (Receiver)
                                └─> 🔓 Déchiffrement XOR
                                     └─> USB série (115200 bauds)
                                          └─> PC #2 (Recepteur.java)
                                               └─> 📊 Affichage temps réel
```

## 📊 Données envoyées

### Simulation incendie Lyon (TestGPSIncendie)

**Format des messages:**
```
FIRE_LAT;45.740320     # Incendie - Latitude
FIRE_LON;4.818560      # Incendie - Longitude
T1_LAT;45.726789       # Camion 1 - Latitude
T1_LON;4.827456        # Camion 1 - Longitude
T2_LAT;45.758234       # Camion 2 - Latitude
T2_LON;4.832123        # Camion 2 - Longitude
T3_LAT;45.781234       # Camion 3 - Latitude
T3_LON;4.803456        # Camion 3 - Longitude
```

**Précision GPS**: 6 décimales (~11 cm)

**Scénario:**
- 🔥 **1 incendie** au Musée des Confluences (position fixe)
- 🚒 **Camion 1** depuis Gerland (5 étapes)
- 🚒 **Camion 2** depuis Bellecour (6 étapes)
- 🚒 **Camion 3** depuis Vaise (8 étapes)

## 🔐 Chiffrement

### Algorithme: XOR symétrique
- **Clé**: `0x5A` (90 en décimal)
- **Type**: Chiffrement et déchiffrement identiques
- **Sécurité**: Basique - suffisant pour projet éducatif

### Exemple
```
Message: "LAT;45.7"
Chiffré: [caractères non imprimables]
Déchiffré: "LAT;45.7"
```

## 🛠️ Configuration requise

### PC #1 et PC #2
- ✅ **Java 8+** (vérifier: `java -version`)
- ✅ **Maven 3.9+** (vérifier: `mvn -version`)
- ✅ **1 micro:bit** connecté en USB
- ✅ Câble USB fonctionnel

### Micro:bits
- ✅ **2 micro:bits** (V1 ou V2)
- ✅ **Firmware flashé** (TypeScript ou C++)
- ✅ **Distance** < 20 mètres entre les deux
- ✅ **Même groupe radio** (1)
- ✅ **Même clé XOR** (0x5A)

## 🐛 Dépannage

### Problème: Aucune donnée reçue sur PC #2

**Checklist:**
1. [ ] Micro:bit #2 flashé avec bon firmware
2. [ ] Recepteur.java lancé AVANT TestGPSIncendie.java
3. [ ] Bon port COM configuré (COM4 par défaut)
4. [ ] Micro:bit #1 envoie bien (vérifier PC #1)
5. [ ] Distance < 20m entre micro:bits
6. [ ] Même groupe radio (1)
7. [ ] Câbles USB fonctionnels

### Problème: Données corrompues

**Solutions:**
- Vérifier que les 2 micro:bits utilisent la même clé XOR (`0x5A`)
- Vérifier baud rate 115200 des deux côtés
- Reflasher les firmwares

### Problème: mvn command not found

```powershell
# Ajouter Maven au PATH
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
```

### Problème: Port COM introuvable

```powershell
# Lister les ports COM disponibles
[System.IO.Ports.SerialPort]::getportnames()

# Modifier dans le code Java:
String portName = "COMX"; // Remplacer X
```

## 📝 Notes importantes

### Ordre de démarrage
1. **D'ABORD** lancer Recepteur.java sur PC #2
2. **ENSUITE** lancer TestGPSIncendie.java sur PC #1

### Ports série par défaut
- **PC #1 (micro:bit #1)**: COM6
- **PC #2 (micro:bit #2)**: COM4

### Délais
- **Envoi GPS**: Toutes les 2 secondes
- **Affichage LED**: 300ms par message

### Format série
- **Baud rate**: 115200
- **Data bits**: 8
- **Parity**: None
- **Stop bits**: 1
- **Délimiteur**: `\n` (PC1→M1), `\r\n` (M2→PC2)

## 🎓 Tests progressifs

### Test 1: Communication simple (1 micro:bit)
```powershell
cd PC1_Java
mvn exec:java "-Dexec.mainClass=com.microbit.TestSimple"
```

### Test 2: GPS Paris (1 micro:bit)
```powershell
cd PC1_Java
mvn exec:java "-Dexec.mainClass=com.microbit.TestGPS"
```

### Test 3: GPS Incendie Lyon (2 micro:bits) ⭐
```powershell
# PC #2
cd PC2_Java
mvn exec:java "-Dexec.mainClass=com.microbit.Recepteur"

# PC #1
cd PC1_Java
mvn exec:java "-Dexec.mainClass=com.microbit.TestGPSIncendie"
```

## ✅ Checklist complète

### Avant de commencer
- [ ] Java 8+ installé sur les 2 PCs
- [ ] Maven installé sur les 2 PCs
- [ ] 2 micro:bits disponibles
- [ ] 2 câbles USB
- [ ] Firmwares compilés (.hex prêts)

### Installation
- [ ] Firmware flashé sur micro:bit #1
- [ ] Firmware flashé sur micro:bit #2
- [ ] PC1_Java compilé (`mvn clean compile`)
- [ ] PC2_Java compilé (`mvn clean compile`)

### Test
- [ ] Micro:bit #1 connecté sur PC #1 (COM6)
- [ ] Micro:bit #2 connecté sur PC #2 (COM4)
- [ ] Recepteur.java lancé sur PC #2
- [ ] TestGPSIncendie.java lancé sur PC #1
- [ ] Données reçues sur PC #2 ✅

## 📚 Documentation par dossier

- `Microbit_CPP/` → Voir README dans chaque sous-dossier
- `Microbit_JavaScript/` → Voir README.md
- `PC1_Java/` → Voir README.md + LANCER_*.bat
- `PC2_Java/` → Voir README.md + LANCER_*.bat

## 🎯 Pour aller plus loin

### Améliorer le chiffrement
- Implémenter AES au lieu de XOR
- Utiliser une clé rotative
- Ajouter un timestamp/nonce

### Améliorer les données GPS
- Ajouter vitesse, cap, altitude
- Implémenter un format NMEA
- Ajouter compression des données

### Améliorer l'interface
- Créer GUI Java (JavaFX)
- Ajouter carte OpenStreetMap
- Logger dans fichier CSV

## 🏆 Système prêt!

Tout est compilé et prêt à utiliser. Il suffit de:
1. Flasher les micro:bits avec les `.hex`
2. Double-cliquer sur `LANCER_RECEPTEUR.bat` (PC #2)
3. Double-cliquer sur `LANCER_GPS_INCENDIE.bat` (PC #1)

**Bon test! 🚀**
