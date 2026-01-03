# 📦 Kit Récepteur PC #2 - Guide d'installation

## 🎯 Contenu du dossier

Ce dossier contient tout ce qu'il faut pour le PC #2 (récepteur) :

```
PC2_Recepteur/
├── pom.xml                                    # Configuration Maven
├── src/main/java/com/microbit/
│   ├── MicrobitLink.java                      # Classe communication série
│   └── Recepteur.java                         # Application de réception
├── microbit-2-recepteur-avec-serie.ts         # Code à flasher sur micro:bit #2
├── INSTALLATION_PC2.md                        # Ce fichier
└── LANCER.bat                                 # Script de lancement rapide (Windows)
```

---

## ⚙️ Installation sur le PC #2

### Étape 1️⃣ : Installer Java

Si Java n'est pas installé :

1. Télécharger Java JDK 8+ : https://adoptium.net/
2. Installer
3. Vérifier dans PowerShell :
```powershell
java -version
```

Tu dois voir : `java version "..."` ✅

---

### Étape 2️⃣ : Installer Maven

**Option A : Installation automatique via PowerShell**

Ouvrir PowerShell et exécuter :

```powershell
# Créer le dossier Maven
New-Item -ItemType Directory -Path "C:\Maven" -Force

# Télécharger Maven
$ProgressPreference = 'SilentlyContinue'
Invoke-WebRequest -Uri "https://archive.apache.org/dist/maven/maven-3/3.9.9/binaries/apache-maven-3.9.9-bin.zip" -OutFile "C:\Maven\maven.zip"

# Décompresser
Expand-Archive -Path "C:\Maven\maven.zip" -DestinationPath "C:\Maven" -Force

# Vérifier
C:\Maven\apache-maven-3.9.9\bin\mvn -version
```

✅ Si tu vois la version Maven, c'est bon !

**Option B : Installation manuelle**

1. Télécharger : https://maven.apache.org/download.cgi
2. Extraire dans `C:\Maven`
3. Vérifier : `C:\Maven\apache-maven-3.9.9\bin\mvn -version`

---

### Étape 3️⃣ : Flasher le micro:bit #2

⚠️ **IMPORTANT** : Le micro:bit #2 doit envoyer les données en série USB !

1. **Brancher** le micro:bit #2 en USB sur le PC #2
2. Ouvrir https://makecode.microbit.org/
3. Créer un nouveau projet : **"M2-Recepteur-Serie"**
4. Cliquer sur **"JavaScript"** (en haut)
5. **Ouvrir** le fichier `microbit-2-recepteur-avec-serie.ts` (dans ce dossier)
6. **Copier TOUT le contenu** (Ctrl+A puis Ctrl+C)
7. **Coller** dans MakeCode (Ctrl+V - remplacer tout)
8. Cliquer sur **"Télécharger"** → fichier `.hex` téléchargé
9. Glisser-déposer le `.hex` sur le lecteur **MICROBIT**
10. Attendre que la LED jaune arrête de clignoter
11. Le micro:bit affiche **"M2"** puis s'efface ✅

---

### Étape 4️⃣ : Identifier le port COM

Dans PowerShell :

```powershell
[System.IO.Ports.SerialPort]::getportnames()
```

Tu verras quelque chose comme :
```
COM3
COM4
COM5
```

Note le port du micro:bit (généralement COM3 ou COM4). Tu en auras besoin !

---

### Étape 5️⃣ : Compiler le projet

Ouvrir PowerShell dans le dossier `PC2_Recepteur` :

```powershell
cd [chemin_vers_PC2_Recepteur]

# Ajouter Maven au PATH (temporaire)
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"

# Compiler
mvn clean compile
```

✅ Si tu vois `BUILD SUCCESS`, c'est bon !

---

## 🚀 Lancement de l'application

### Méthode 1 : Ligne de commande

```powershell
# Dans le dossier PC2_Recepteur
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
mvn exec:java "-Dexec.mainClass=com.microbit.Recepteur"
```

### Méthode 2 : Script automatique (Windows)

Double-cliquer sur **`LANCER.bat`** (si créé)

---

## 📝 Utilisation

1. **Lancer l'application** (méthode ci-dessus)

2. L'application affiche :
```
╔═══════════════════════════════════════════╗
║  RÉCEPTEUR PC #2 ← micro:bit #2          ║
╚═══════════════════════════════════════════╝

=== Ports série disponibles ===
1. COM4 - Périphérique série USB (COM4)
================================

Entrez le port COM du micro:bit #2 (ex: COM4) :
```

3. **Taper le port COM** de ton micro:bit (ex : `COM4`) et appuyer sur **Entrée**

4. L'application affiche :
```
✓ Port COM4 ouvert avec succès
✓ Micro:bit prêt

▶ En attente de données du micro:bit #2...

📌 Appuyez sur Ctrl+C pour arrêter

════════════════════════════════════════════
```

5. **L'application est prête !** Elle attend les données du PC #1

---

## 🎯 Test avec le PC #1

Une fois l'application lancée sur le PC #2 :

1. Sur le **PC #1**, lancer l'application émettrice
2. Les données apparaissent sur le **PC #2** :

```
📥 [14:32:15] Message #1 : 0
   └─ Valeur: 0

📥 [14:32:17] Message #2 : SPEED;5
   ├─ Type  : SPEED
   └─ Valeur: 5

📥 [14:32:19] Message #3 : SPEED;10
   ├─ Type  : SPEED
   └─ Valeur: 10
...
```

---

## ❓ Différence entre micro:bit #1 normal et DEBUG

### `microbit-1-passerelle.ts` (Normal)
- Affiche les valeurs reçues pendant **500ms**
- Adapté pour un flux rapide de données
- Utilise au quotidien

### `microbit-1-passerelle-DEBUG.ts` (DEBUG)
- Affiche les valeurs reçues pendant **1000ms** (2× plus long)
- Meilleur pour le débogage (tu vois mieux les valeurs)
- Ralentit légèrement le flux

**Recommandation** :
- **Démarrage/test** : utiliser DEBUG (tu vois mieux ce qui se passe)
- **Production** : utiliser Normal (plus rapide)

---

## 🐛 Problèmes fréquents

### ❌ "Port COM occupé"

**Cause** : MakeCode, Serial Monitor ou autre programme utilise le port

**Solution** :
1. Fermer TOUS les programmes (MakeCode, navigateur, etc.)
2. Débrancher/rebrancher le micro:bit
3. Relancer l'application

### ❌ "Aucun message reçu"

**Vérifications** :
1. Le micro:bit #2 est bien flashé avec `microbit-2-recepteur-avec-serie.ts` ?
2. Le PC #1 envoie bien des données ?
3. Les deux micro:bits sont allumés ?
4. La communication radio fonctionne ? (le micro:bit #2 affiche les valeurs)

**Test** : 
- Vérifie que le micro:bit #2 affiche bien les nombres sur ses LEDs
- Si oui, mais pas de réception PC → reflasher le micro:bit avec le bon code

### ❌ "mvn non reconnu"

**Solution** :
```powershell
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
```

---

## ✅ Checklist complète

Avant de lancer :

- [ ] Java installé (`java -version` fonctionne)
- [ ] Maven installé (`mvn -version` fonctionne OU script utilise chemin complet)
- [ ] micro:bit #2 flashé avec **`microbit-2-recepteur-avec-serie.ts`** ⚠️
- [ ] micro:bit #2 branché en USB
- [ ] Port COM identifié (ex : COM4)
- [ ] Projet compilé (`mvn clean compile` réussi)
- [ ] Aucun autre programme n'utilise le port COM

---

## 📊 Flux de données complet

```
PC #1                    micro:bit #1           micro:bit #2           PC #2
  │                           │                       │                  │
  │──SPEED;42 (série)────────>│                       │                  │
  │                           │──SPEED;42 (radio)────>│                  │
  │                           │                       │──SPEED;42 ────────>│
  │                           │                       │  (série USB)      │
  │                           │                       │                  │ 📥 Affiche !
  │                           │<──ACK;SPEED;42────────│                  │
  │<──ACK;SPEED;42 (série)────│   (radio)             │                  │
  │                           │                       │                  │
```

---

## 🎓 Résumé rapide

1. **Installer** Java + Maven
2. **Flasher** le micro:bit #2 avec `microbit-2-recepteur-avec-serie.ts`
3. **Compiler** : `mvn clean compile`
4. **Lancer** : `mvn exec:java "-Dexec.mainClass=com.microbit.Recepteur"`
5. **Entrer** le port COM (ex : COM4)
6. **Attendre** les données du PC #1

**C'est tout !** 🎉

---

## 📞 Support

Si problème, vérifier dans l'ordre :

1. Java et Maven installés ?
2. micro:bit flashé avec le BON code ?
3. Port COM correct ?
4. Aucun autre programme n'utilise le port ?
5. PC #1 envoie bien des données ?

**Bon test !** 🚀
