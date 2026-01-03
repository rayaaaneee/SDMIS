# PC #2 - Application Java de réception GPS

## 📝 Description
Application Java pour recevoir les données GPS déchiffrées depuis micro:bit #2.

## 📦 Contenu

### Classes
- **`MicrobitLink.java`** - Utilitaire de communication série
- **`Recepteur.java`** - Application de réception continue

### Fichier de configuration
- **`pom.xml`** - Configuration Maven avec jSerialComm 2.10.4

## 🚀 Utilisation rapide

### 1. Compiler le projet
```powershell
cd PC2_Java
mvn clean compile
```

### 2. Lancer l'application
```powershell
mvn exec:java "-Dexec.mainClass=com.microbit.Recepteur"
```

**Alternative: Script batch Windows**
```powershell
# Créer LANCER.bat avec:
@echo off
mvn exec:java "-Dexec.mainClass=com.microbit.Recepteur"
pause

# Puis double-cliquer sur LANCER.bat
```

## ⚙️ Prérequis

### Logiciels
- **Java 8+** (vérifier: `java -version`)
- **Maven 3.9+** (vérifier: `mvn -version`)

### Matériel
- **1 micro:bit #2** connecté en USB (port COM4 par défaut)
- Câble USB

### Configuration
Si votre micro:bit n'est pas sur COM4, modifier dans `Recepteur.java`:
```java
String portName = "COMX"; // Remplacer X par votre port
```

Trouver le port COM:
```powershell
[System.IO.Ports.SerialPort]::getportnames()
```

## 📊 Fonctionnalités de Recepteur.java

### Affichage en temps réel
```
╔════════════════════════════════════════════╗
║   RÉCEPTEUR GPS - MICRO:BIT #2 → PC #2    ║
╚════════════════════════════════════════════╝
Port: COM4

✓ Connexion établie avec le micro:bit #2
📡 En attente de messages...

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

[14:30:15] 🔥 FIRE_LAT;45.740320
[14:30:16] 🔥 FIRE_LON;4.818560
[14:30:17] 🚒 T1_LAT;45.726789
[14:30:18] 🚒 T1_LON;4.827456
[14:30:19] 🚒 T2_LAT;45.758234
[14:30:20] 🚒 T2_LON;4.832123
```

### Statistiques
- **Horodatage** de chaque message
- **Icônes** selon le type (🔥 incendie, 🚒 camions)
- **Compteur** de messages reçus

### Mode continu
L'application tourne en **boucle infinie** jusqu'à:
- Arrêt manuel (Ctrl+C)
- Déconnexion du micro:bit
- Erreur de communication

## 🔧 Structure

```
PC2_Java/
├── pom.xml                          # Configuration Maven
├── src/
│   └── main/
│       └── java/
│           └── com/
│               └── microbit/
│                   ├── MicrobitLink.java
│                   └── Recepteur.java
├── target/                          # Fichiers compilés (généré)
└── README.md                        # Ce fichier
```

## 🐛 Dépannage

**Erreur: Port COM4 introuvable**
```
Solution: Modifier portName dans Recepteur.java avec le bon port
```

**Erreur: mvn command not found**
```
Solution: Ajouter Maven au PATH:
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
```

**Aucune donnée reçue**
```
Vérifier:
1. Micro:bit #2 flashé avec firmware C++ (microbit-2-receiver.hex)
2. Micro:bit #1 envoie bien des données (vérifier PC #1)
3. Les deux micro:bits sont à moins de 20m
4. Même groupe radio (RADIO_GROUP = 1)
5. Bon port COM sélectionné
```

**Données corrompues**
```
Solution:
1. Vérifier que micro:bit #2 utilise la même clé XOR (0x5A)
2. Vérifier baud rate 115200
3. Reflasher le firmware C++ si nécessaire
```

## 📡 Format de communication

### Radio → Micro:bit #2
- **Fréquence**: 2.4 GHz
- **Groupe**: 1
- **Format**: Données chiffrées XOR

### Micro:bit #2 → PC #2 (USB série)
- **Baud rate**: 115200
- **Format**: `TYPE;VALEUR\r\n`
- **Exemples**: 
  - `FIRE_LAT;45.740320\r\n`
  - `T1_LON;4.827456\r\n`
  - `SPEED;75\r\n`

## 🎯 Workflow complet

```
PC #1 (TestGPSIncendie)
    ↓ USB série
Micro:bit #1 (C++ Gateway - chiffrement XOR)
    ↓ Radio chiffrée
Micro:bit #2 (C++ Receiver - déchiffrement XOR)
    ↓ USB série
PC #2 (Recepteur) ← VOUS ÊTES ICI
```

## 📝 Code principal (Recepteur.java)

```java
// Boucle de réception continue
while (true) {
    if (microbit.hasData()) {
        String message = microbit.readLine();
        
        // Horodatage
        String timestamp = LocalTime.now().format(timeFormat);
        
        // Affichage avec icône
        if (message.startsWith("FIRE")) {
            System.out.printf("[%s] 🔥 %s%n", timestamp, message);
        } else if (message.startsWith("T")) {
            System.out.printf("[%s] 🚒 %s%n", timestamp, message);
        } else {
            System.out.printf("[%s] 📍 %s%n", timestamp, message);
        }
        
        compteur++;
    }
    Thread.sleep(50); // Pause courte
}
```

## ✅ Checklist avant lancement

- [ ] Java 8+ installé
- [ ] Maven installé et dans PATH
- [ ] Micro:bit #2 connecté en USB
- [ ] **Firmware C++ flashé sur micro:bit #2** (important!)
- [ ] Port COM correct dans Recepteur.java
- [ ] Projet compilé (`mvn clean compile`)
- [ ] PC #1 et micro:bit #1 en fonctionnement

## 🔐 Note sur le chiffrement

Le déchiffrement est fait **automatiquement** par le firmware C++ du micro:bit #2.

Vous recevez des données **déjà déchiffrées** sur PC #2.

Clé XOR utilisée: `0x5A` (90 en décimal)

## 🎯 Test complet du système

1. **Sur PC #2** (ce PC):
   ```powershell
   cd PC2_Java
   mvn exec:java "-Dexec.mainClass=com.microbit.Recepteur"
   ```

2. **Sur PC #1** (l'autre PC):
   ```powershell
   cd PC1_Java
   mvn exec:java "-Dexec.mainClass=com.microbit.TestGPSIncendie"
   ```

3. **Observer**:
   - PC #1: Envoi des positions
   - Micro:bit #1: LED R → T
   - Micro:bit #2: LED R → T
   - PC #2: Réception des positions

✅ **Système fonctionnel!**
