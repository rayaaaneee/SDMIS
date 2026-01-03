# PC #1 - Applications Java d'émission GPS

## 📝 Description
Applications Java pour envoyer des données GPS simulées vers micro:bit #1.

## 📦 Contenu

### Classes principales
- **`MicrobitLink.java`** - Utilitaire de communication série
- **`Main.java`** - Application complète avec 2 micro:bits et ACK
- **`TestSimple.java`** - Test simple avec 1 micro:bit (4 phases)
- **`TestGPS.java`** - Simulation GPS parcours Paris
- **`TestGPSIncendie.java`** - Simulation intervention incendie Lyon (3 camions)

### Fichier de configuration
- **`pom.xml`** - Configuration Maven avec jSerialComm 2.10.4

## 🚀 Utilisation rapide

### 1. Compiler le projet
```powershell
cd PC1_Java
mvn clean compile
```

### 2. Lancer une application

**Test simple (recommandé pour débuter):**
```powershell
mvn exec:java "-Dexec.mainClass=com.microbit.TestSimple"
```

**Simulation GPS incendie Lyon:**
```powershell
mvn exec:java "-Dexec.mainClass=com.microbit.TestGPSIncendie"
```

**Simulation GPS Paris:**
```powershell
mvn exec:java "-Dexec.mainClass=com.microbit.TestGPS"
```

**Application complète (2 micro:bits avec ACK):**
```powershell
mvn exec:java "-Dexec.mainClass=com.microbit.Main"
```

## ⚙️ Prérequis

### Logiciels
- **Java 8+** (vérifier: `java -version`)
- **Maven 3.9+** (vérifier: `mvn -version`)

### Matériel
- **1 micro:bit** connecté en USB (port COM6 par défaut)
- Câble USB

### Configuration
Si votre micro:bit n'est pas sur COM6, modifier dans le code:
```java
String portName = "COMX"; // Remplacer X par votre port
```

Trouver le port COM:
```powershell
[System.IO.Ports.SerialPort]::getportnames()
```

## 📊 Détails des applications

### TestSimple.java
Test basique en 4 phases (délai 2000ms entre chaque):
1. Nombres 0-10
2. SPEED 0-100
3. TEMP 15-30
4. VALUE oscillant

**Utilisation:**
- Idéal pour vérifier la communication
- 1 seul micro:bit nécessaire

### TestGPS.java
Simulation d'un parcours touristique à Paris:
- 10 positions (Tour Eiffel, Arc de Triomphe, etc.)
- Format: `LAT;48.8566` et `LON;2.3522`
- Précision: 4 décimales (~11m)
- Variation aléatoire ±50m

### TestGPSIncendie.java ⭐ RECOMMANDÉ
Simulation d'intervention incendie à Lyon:
- **1 incendie** fixe (Musée des Confluences)
- **3 camions de pompiers** en déplacement
  - Camion 1: Gerland → incendie (5 étapes)
  - Camion 2: Bellecour → incendie (6 étapes)
  - Camion 3: Vaise → incendie (8 étapes)
- Format: `FIRE_LAT;45.740320`, `T1_LON;4.827456`, etc.
- Précision: 6 décimales (~11cm)
- Horodatage, statistiques

**Messages envoyés:**
```
FIRE_LAT;45.740320    # Position incendie (latitude)
FIRE_LON;4.818560     # Position incendie (longitude)
T1_LAT;45.726789      # Camion 1 latitude
T1_LON;4.827456       # Camion 1 longitude
T2_LAT;45.758234      # Camion 2 latitude
T2_LON;4.832123       # Camion 2 longitude
T3_LAT;45.781234      # Camion 3 latitude
T3_LON;4.803456       # Camion 3 longitude
```

### Main.java
Application complète avec 2 micro:bits:
- Envoi vers micro:bit #1
- Réception depuis micro:bit #2
- Gestion des ACK
- Boucle bidirectionnelle

## 🔧 Structure Maven

```
PC1_Java/
├── pom.xml                          # Configuration Maven
├── src/
│   └── main/
│       └── java/
│           └── com/
│               └── microbit/
│                   ├── MicrobitLink.java
│                   ├── Main.java
│                   ├── TestSimple.java
│                   ├── TestGPS.java
│                   └── TestGPSIncendie.java
├── target/                          # Fichiers compilés (généré)
└── README.md                        # Ce fichier
```

## 🐛 Dépannage

**Erreur: Port COM6 introuvable**
```
Solution: Modifier portName dans le code avec le bon port
```

**Erreur: mvn command not found**
```
Solution: Ajouter Maven au PATH ou utiliser chemin complet:
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
```

**Erreur: Compilation failed**
```
Solution: Vérifier Java 8+ installé
java -version
```

**Aucune donnée envoyée**
```
Solution: 
1. Vérifier micro:bit #1 connecté et flashé avec bon firmware
2. Vérifier bon port COM
3. Vérifier câble USB fonctionnel
```

## 📡 Format de communication

### Série USB → Micro:bit
- **Baud rate**: 115200
- **Format**: `TYPE;VALEUR\n`
- **Exemples**: 
  - `LAT;45.740320\n`
  - `SPEED;75\n`
  - `FIRE_LAT;45.740320\n`

### Traitement micro:bit
1. Réception série
2. **Chiffrement XOR** (firmware C++)
3. Transmission radio vers M2

## 🎯 Workflow complet

```
PC #1 (TestGPSIncendie)
    ↓ USB série
Micro:bit #1 (C++ Gateway)
    ↓ Radio chiffrée
Micro:bit #2 (C++ Receiver)
    ↓ USB série
PC #2 (Recepteur)
```

## 📝 Notes importantes

1. **Port COM**: Vérifier dans Gestionnaire de périphériques Windows
2. **Firmware**: Utiliser versions C++ (dossier `Microbit_CPP/`) pour chiffrement
3. **Délais**: TestGPSIncendie envoie toutes les 2 secondes
4. **Format**: Messages terminés par `\n`

## ✅ Checklist avant lancement

- [ ] Java 8+ installé
- [ ] Maven installé et dans PATH
- [ ] Micro:bit #1 connecté en USB
- [ ] Firmware C++ flashé sur micro:bit #1
- [ ] Port COM correct dans le code
- [ ] Projet compilé (`mvn clean compile`)
