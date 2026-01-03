# 📘 Documentation Projet Communication PC ↔ micro:bit

## 🎯 Vue d'ensemble du projet

Ce projet permet une communication bidirectionnelle entre un PC (application Java) et deux micro:bits via :
- **Liaison série USB** (PC ↔ micro:bit #1)
- **Liaison radio 2.4GHz** (micro:bit #1 ↔ micro:bit #2)

```
┌─────────────┐   USB/Série    ┌──────────────┐   Radio 2.4GHz   ┌──────────────┐
│  PC (Java)  │ ═══════════════> │ micro:bit #1 │ ~~~~~~~~~~~~~~~~> │ micro:bit #2 │
│  Simulation │                  │  Passerelle  │                   │  Affichage   │
│             │ <═══════════════ │  Série↔Radio │ <~~~~~~~~~~~~~~~~ │  + Retour    │
└─────────────┘   COM6, 115200   └──────────────┘   Groupe radio 1  └──────────────┘
```

---

## 📂 Structure du projet

```
Projet_transversale/
│
├── pom.xml                              # Configuration Maven (dépendances, compilation)
│
├── src/main/java/com/microbit/
│   ├── MicrobitLink.java                # Classe utilitaire communication série
│   ├── Main.java                        # Application complète (avec 2 micro:bits)
│   └── TestSimple.java                  # Version test (avec 1 seul micro:bit)
│
├── microbit-1-passerelle.ts             # Code micro:bit #1 (passerelle série↔radio)
├── microbit-1-passerelle-DEBUG.ts       # Version DEBUG avec pause 1s d'affichage
├── microbit-2-recepteur.ts              # Code micro:bit #2 (récepteur et affichage)
│
├── README.md                            # Vue d'ensemble du projet
├── TUTO_TEST_1_MICROBIT.md              # Guide détaillé pour test avec 1 micro:bit
└── GUIDE_COMPLET.md                     # Ce fichier (documentation complète)
```

---

## 📄 Description détaillée des fichiers

### 🔧 Fichiers Java

#### `pom.xml`
**Rôle** : Configuration Maven du projet
- Définit le projet (groupId, artifactId, version)
- Déclare la dépendance **jSerialComm 2.10.4** (communication série)
- Configure la compilation Java 8
- Configure les plugins Maven

#### `MicrobitLink.java`
**Rôle** : Classe utilitaire pour la communication série avec le micro:bit

**Méthodes principales** :
- `MicrobitLink(String portName)` : Constructeur, ouvre le port série COM
- `sendMessage(String msg)` : Envoie un message texte (ajoute `\n` automatiquement)
- `sendInt(int value)` : Envoie un entier
- `sendFormattedMessage(String type, int value)` : Envoie au format `TYPE;VALEUR`
- `readLine()` : Lit une ligne depuis le micro:bit (pour les ACK)
- `hasData()` : Vérifie si des données sont disponibles
- `isConnected()` : Vérifie si le port est ouvert
- `close()` : Ferme proprement la connexion
- `listAvailablePorts()` : Affiche tous les ports COM disponibles

**Configuration série** :
- Baudrate : 115200
- 8 bits de données
- 1 bit de stop
- Pas de parité

#### `TestSimple.java`
**Rôle** : Application de test avec 1 seul micro:bit (mode démo)

**Fonctionnalités** :
1. Affiche les ports COM disponibles
2. Demande le port du micro:bit
3. Exécute 4 tests séquentiels :
   - **Test 1** : Nombres simples (0 à 10)
   - **Test 2** : Messages `SPEED;X` (0 à 100 par pas de 10)
   - **Test 3** : Messages `TEMP;X` (15 à 30 par pas de 3)
   - **Test 4** : Simulation continue avec variation (0-100-0)
4. Délai de 2 secondes entre chaque envoi

**Utilisation** : Pour tester la communication PC → micro:bit sans avoir le 2ème micro:bit

#### `Main.java`
**Rôle** : Application complète pour 2 micro:bits (système complet)

**Fonctionnalités** :
- Envoie des données au micro:bit #1
- Le micro:bit #1 relaye en radio au micro:bit #2
- Le micro:bit #2 affiche et renvoie des ACK
- L'application Java reçoit et affiche les ACK

**Utilisation** : Pour le système complet bidirectionnel

---

### 📡 Fichiers micro:bit (TypeScript MakeCode)

#### `microbit-1-passerelle.ts`
**Rôle** : Code pour le micro:bit #1 (passerelle entre série USB et radio)

**Fonctionnalités** :
- **Au démarrage** : Affiche "M1" puis s'efface
- **Réception série USB** :
  - Lit les données ligne par ligne (délimiteur `\n`)
  - Parse le format `TYPE;VALEUR` ou nombre simple
  - Affiche la valeur sur l'écran LED (500ms)
  - Transmet en radio vers le groupe 1
- **Réception radio** :
  - Reçoit des messages du micro:bit #2
  - Affiche un carré (□) brièvement
  - Relaye vers le PC via série USB

**Configuration** :
- Groupe radio : 1
- Baudrate série : 115200
- Délimiteur : `\n` (nouvelle ligne)

#### `microbit-1-passerelle-DEBUG.ts`
**Rôle** : Version DEBUG du micro:bit #1 avec affichage prolongé

**Différences** :
- Pause d'affichage augmentée à **1000ms** (au lieu de 500ms)
- Meilleure visibilité des valeurs reçues
- Idéal pour le débogage

#### `microbit-2-recepteur.ts`
**Rôle** : Code pour le micro:bit #2 (récepteur final et affichage)

**Fonctionnalités** :
- **Au démarrage** : Affiche "M2" puis s'efface
- **Réception radio** :
  - Écoute le groupe radio 1
  - Affiche une coche (✓) brièvement
  - Parse le message reçu :
    - Si format `TYPE;VALEUR` : extrait et affiche la valeur
    - Si nombre simple : affiche directement
  - Affiche le nombre sur l'écran LED
  - Renvoie un ACK en radio : `ACK;TYPE;VALEUR` ou `ACK;VALEUR`

**Configuration** :
- Groupe radio : 1 (identique au micro:bit #1)

---

## 🚀 Commandes essentielles

### ⚙️ Installation initiale

#### Installer Maven (si pas déjà fait)

**Windows - Téléchargement manuel** :
```powershell
# Créer le dossier
New-Item -ItemType Directory -Path "C:\Maven" -Force

# Télécharger Maven
$ProgressPreference = 'SilentlyContinue'
Invoke-WebRequest -Uri "https://archive.apache.org/dist/maven/maven-3/3.9.9/binaries/apache-maven-3.9.9-bin.zip" -OutFile "C:\Maven\maven.zip"

# Décompresser
Expand-Archive -Path "C:\Maven\maven.zip" -DestinationPath "C:\Maven" -Force

# Ajouter au PATH (session actuelle)
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"

# Vérifier
mvn -version
```

**Ajouter Maven au PATH permanent** :
```powershell
# En PowerShell Admin
[Environment]::SetEnvironmentVariable("Path", $env:Path + ";C:\Maven\apache-maven-3.9.9\bin", "Machine")
```

### 🔨 Compilation

**Nettoyer et compiler le projet** :
```powershell
cd d:\Cours\Projet_transversale
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
mvn clean compile
```

**Uniquement compiler** :
```powershell
mvn compile
```

**Nettoyer les fichiers compilés** :
```powershell
mvn clean
```

### ▶️ Exécution

**Lancer le test simple (1 micro:bit)** :
```powershell
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
mvn exec:java "-Dexec.mainClass=com.microbit.TestSimple"
```

**Lancer l'application complète (2 micro:bits)** :
```powershell
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
mvn exec:java "-Dexec.mainClass=com.microbit.Main"
```

**Compiler et lancer en une commande** :
```powershell
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
mvn clean compile exec:java "-Dexec.mainClass=com.microbit.TestSimple"
```

### 📦 Créer un JAR exécutable

```powershell
mvn clean package

# Puis exécuter avec :
java -cp target/microbit-communication-1.0.0.jar com.microbit.TestSimple
```

---

## 🧪 Guide de test complet

### 📋 Prérequis

1. ✅ Java JDK 8+ installé (`java -version`)
2. ✅ Maven installé (`mvn -version`)
3. ✅ 1 ou 2 micro:bits BBC
4. ✅ Câble USB micro-USB
5. ✅ Accès à https://makecode.microbit.org/

### 🔍 Identifier le port COM du micro:bit

**Méthode 1 : PowerShell**
```powershell
[System.IO.Ports.SerialPort]::getportnames()
```

**Méthode 2 : Gestionnaire de périphériques**
1. `Win + X` → **Gestionnaire de périphériques**
2. Développer **"Ports (COM et LPT)"**
3. Chercher **"USB Serial Device (COMx)"** ou **"mbed Serial Port (COMx)"**
4. Noter le numéro (ex : COM6)

### 🎯 Test avec 1 micro:bit

#### Étape 1 : Flasher le micro:bit #1

1. Ouvrir https://makecode.microbit.org/
2. Créer un nouveau projet : **"Test-Passerelle"**
3. Cliquer sur **"JavaScript"** (en haut)
4. Sélectionner tout le code (Ctrl+A)
5. Ouvrir `microbit-1-passerelle-DEBUG.ts` dans VS Code
6. Copier **tout le contenu** (Ctrl+C)
7. Coller dans MakeCode (Ctrl+V)
8. Cliquer sur **"Télécharger"** → fichier `.hex` téléchargé
9. Brancher le micro:bit en USB
10. Glisser-déposer le `.hex` sur le lecteur **MICROBIT**
11. Attendre que la LED jaune arrête de clignoter
12. Le micro:bit affiche **"M1"** puis s'efface ✅

#### Étape 2 : Lancer le test Java

```powershell
cd d:\Cours\Projet_transversale
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
mvn clean compile
mvn exec:java "-Dexec.mainClass=com.microbit.TestSimple"
```

#### Étape 3 : Entrer le port COM

Quand l'application demande :
```
Entrez le nom du port (ex: COM4) : 
```

Taper : `COM6` (ou ton port) et appuyer sur **Entrée**

#### Étape 4 : Observer les résultats

**Console Java** :
```
✓ Port COM6 ouvert avec succès
✓ Micro:bit prêt

▶ Test d'envoi de données...

--- Test 1 : Nombres simples ---
📤 Envoi : 0
📤 Envoi : 1
📤 Envoi : 2
...
```

**micro:bit** :
- Les nombres s'affichent en séquence : 0, 1, 2, 3...
- Chaque nombre reste affiché 1 seconde
- Ensuite : SPEED 0, 10, 20, 30...
- Puis : TEMP 15, 18, 21, 24...
- Enfin : VALUE 5, 10, 15... 100, 95, 90...

**Durée totale** : environ 1 minute 36 secondes

✅ **Test réussi si** : les nombres s'affichent correctement sur le micro:bit

### 🎯 Test avec 2 micro:bits (système complet)

#### Étape 1 : Flasher les deux micro:bits

**micro:bit #1** : Utiliser `microbit-1-passerelle.ts`
**micro:bit #2** : Utiliser `microbit-2-recepteur.ts`

Répéter la procédure de flash pour chaque micro:bit.

#### Étape 2 : Configuration physique

- **micro:bit #1** : Branché en USB au PC (port COM6 par exemple)
- **micro:bit #2** : Alimenté par batterie OU USB (sur autre port/alimentation)
- Les deux doivent être allumés

#### Étape 3 : Vérification

Au démarrage :
- micro:bit #1 affiche **"M1"**
- micro:bit #2 affiche **"M2"**

#### Étape 4 : Lancer l'application complète

```powershell
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
mvn exec:java "-Dexec.mainClass=com.microbit.Main"
```

Entrer le port du micro:bit #1 (ex : COM6)

#### Étape 5 : Observer le système complet

**Console Java** :
```
📤 Envoi : SPEED;0
📤 Envoi : SPEED;5
📥 Reçu : ACK;SPEED;5
📤 Envoi : SPEED;10
📥 Reçu : ACK;SPEED;10
...
```

**micro:bit #1** :
- Affiche les valeurs envoyées (transitoire)
- Affiche □ quand il reçoit des ACK en radio

**micro:bit #2** :
- Affiche ✓ à chaque réception
- Affiche les valeurs reçues
- Transmet les ACK en radio

✅ **Système complet fonctionnel** : communication bidirectionnelle PC ↔ micro:bit #1 ↔ micro:bit #2 ↔ PC

---

## 🐛 Dépannage

### Problème : `mvn` non reconnu

**Cause** : Maven pas dans le PATH

**Solution** :
```powershell
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
```

Ou ajouter au PATH système permanent.

### Problème : Port COM occupé

**Cause** : MakeCode, Serial Monitor ou autre programme utilise le port

**Solution** :
1. Fermer tous les programmes (MakeCode, PuTTY, Serial Monitor)
2. Débrancher/rebrancher le micro:bit
3. Relancer l'application Java

### Problème : Aucun port COM détecté

**Cause** : Drivers micro:bit non installés

**Solution** :
1. Télécharger les drivers : https://os.mbed.com/docs/mbed-os/latest/program-setup/windows-serial-driver.html
2. Installer et redémarrer
3. Vérifier dans le Gestionnaire de périphériques

### Problème : Le micro:bit n'affiche rien

**Cause** : Code pas flashé ou mauvais baudrate

**Solution** :
1. Vérifier que le `.hex` a bien été copié
2. Vérifier que le micro:bit affiche "M1" ou "M2" au démarrage
3. Reflasher le micro:bit
4. Vérifier le baudrate (115200 partout)

### Problème : Les messages ne se terminent pas par `\n`

**Cause** : `onDataReceived` ne se déclenche pas

**Solution** :
La classe `MicrobitLink` ajoute automatiquement `\n`. Si tu envoies manuellement, assure-toi d'ajouter `\n`.

### Problème : micro:bit #2 ne reçoit rien en radio

**Cause** : Groupe radio différent

**Solution** :
Vérifier que les deux micro:bits utilisent `radio.setGroup(1)`

---

## 📊 Format des messages

### PC → micro:bit #1 (série)

**Format 1 : Nombre simple**
```
42\n
```

**Format 2 : Type + Valeur**
```
SPEED;75\n
TEMP;23\n
VALUE;100\n
```

### micro:bit #1 → micro:bit #2 (radio)

Même format (sans `\n`) :
```
42
SPEED;75
TEMP;23
```

### micro:bit #2 → micro:bit #1 → PC (radio + série)

**ACK avec type** :
```
ACK;SPEED;75\n
ACK;TEMP;23\n
```

**ACK simple** :
```
ACK;42\n
ACK;TEXT\n
```

---

## 🔧 Personnalisation

### Modifier le délai d'envoi

Dans `TestSimple.java`, changer les valeurs de `Thread.sleep(...)` :

```java
Thread.sleep(2000); // 2 secondes entre chaque envoi
```

### Modifier le groupe radio

Dans les fichiers `.ts`, changer :

```typescript
radio.setGroup(1) // Groupe 1 à 255
```

### Modifier le baudrate

**Java** (`MicrobitLink.java`) :
```java
serialPort.setBaudRate(115200);
```

**micro:bit** (`.ts`) :
```typescript
serial.setBaudRate(BaudRate.BaudRate115200)
```

### Ajouter de nouveaux types de messages

Dans `TestSimple.java` :
```java
link.sendFormattedMessage("CUSTOM", 42);
```

Le micro:bit affichera automatiquement la valeur `42`.

---

## 📚 Ressources supplémentaires

- **MakeCode micro:bit** : https://makecode.microbit.org/
- **jSerialComm Documentation** : https://fazecast.github.io/jSerialComm/
- **Maven Getting Started** : https://maven.apache.org/guides/getting-started/
- **micro:bit Radio** : https://makecode.microbit.org/reference/radio
- **micro:bit Serial** : https://makecode.microbit.org/reference/serial

---

## ✅ Checklist de démarrage rapide

- [ ] Java JDK installé
- [ ] Maven installé et dans le PATH
- [ ] micro:bit(s) flashé(s) avec le bon code
- [ ] Port COM identifié
- [ ] Aucun autre programme n'utilise le port COM
- [ ] Projet compilé : `mvn clean compile`
- [ ] Test lancé : `mvn exec:java "-Dexec.mainClass=com.microbit.TestSimple"`
- [ ] Port COM entré correctement
- [ ] Valeurs s'affichent sur le micro:bit

---

## 🎓 Concepts clés

### Communication série (UART)
- **Full-duplex** : envoi et réception simultanés
- **Baudrate** : 115200 bits/seconde (doit être identique PC ↔ micro:bit)
- **Délimiteur** : `\n` déclenche `onDataReceived` côté micro:bit
- **Format texte** : messages en ASCII/UTF-8

### Communication radio micro:bit
- **Fréquence** : 2.4GHz (Bluetooth Low Energy compatible)
- **Portée** : 20-70 mètres (selon environnement)
- **Groupe** : 0-255 (seuls les micro:bits du même groupe communiquent)
- **Format** : chaînes de caractères (max 19 caractères)

### Architecture Passerelle
- **micro:bit #1** : convertit série ↔ radio (bidirectionnel)
- Permet d'étendre la portée USB avec la radio
- Isole le PC de la complexité radio
- Facilite le débogage (un point d'entrée/sortie)

---

**🎉 Bon développement !**
