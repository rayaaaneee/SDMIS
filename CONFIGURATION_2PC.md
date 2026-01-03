# 🔄 Configuration à 2 PC : Guide de mise en place

## 🎯 Architecture du système complet

```
┌─────────────┐   USB/Série    ┌──────────────┐   Radio 2.4GHz   ┌──────────────┐   USB/Série    ┌─────────────┐
│   PC #1     │ ═══════════════>│ micro:bit #1 │ ~~~~~~~~~~~~~~~~>│ micro:bit #2 │═══════════════>│   PC #2     │
│  Émetteur   │                 │  Passerelle  │                  │  Récepteur   │                │  Récepteur  │
│  (Java)     │ <═══════════════│  Série↔Radio │ <~~~~~~~~~~~~~~~~│  + Série USB │                │  (Java)     │
└─────────────┘   COM6, 115200  └──────────────┘   Groupe radio 1 └──────────────┘   COM4, 115200 └─────────────┘
```

**Flux de données** :
1. **PC #1** envoie `SPEED;42` au **micro:bit #1** (série USB)
2. **micro:bit #1** transmet en **radio** au **micro:bit #2**
3. **micro:bit #2** :
   - Affiche `42` sur son écran LED
   - Envoie `SPEED;42` au **PC #2** (série USB)
   - Envoie `ACK;SPEED;42` en radio au **micro:bit #1**
4. **micro:bit #1** renvoie l'ACK au **PC #1** (série USB)

---

## 🔧 Configuration matérielle

### PC #1 (Émetteur)
- **micro:bit #1** branché en USB
- Port COM : ex. `COM6`
- Code flashé : `microbit-1-passerelle.ts` (ou DEBUG)

### PC #2 (Récepteur)
- **micro:bit #2** branché en USB
- Port COM : ex. `COM4`
- Code flashé : `microbit-2-recepteur-avec-serie.ts` ⚠️ **NOUVEAU**

---

## 📝 Étapes de configuration

### 1️⃣ Sur le PC #2 : Reflasher le micro:bit #2

⚠️ **Important** : Le micro:bit #2 doit maintenant envoyer aussi en série USB.

1. Ouvrir https://makecode.microbit.org/
2. Créer un nouveau projet : **"M2-Radio-Serie"**
3. Passer en mode **JavaScript**
4. Copier **tout le contenu** de `microbit-2-recepteur-avec-serie.ts`
5. Coller dans l'éditeur MakeCode
6. Télécharger le `.hex`
7. Copier le `.hex` sur le **micro:bit #2**
8. Vérifier qu'il affiche **"M2"** au démarrage

### 2️⃣ Sur le PC #2 : Copier le projet Java

Tu dois avoir le même projet Java sur le PC #2. Deux options :

**Option A : Copier le dossier complet**
```
Copier tout le dossier Projet_transversale vers le PC #2
```

**Option B : Créer un mini-projet (juste la réception)**

Sur le PC #2, copier uniquement :
- `pom.xml`
- `src/main/java/com/microbit/MicrobitLink.java`
- `src/main/java/com/microbit/Recepteur.java`

### 3️⃣ Sur le PC #2 : Installer Maven (si nécessaire)

Si Maven n'est pas installé sur le PC #2 :

```powershell
# Créer le dossier
New-Item -ItemType Directory -Path "C:\Maven" -Force

# Télécharger Maven
$ProgressPreference = 'SilentlyContinue'
Invoke-WebRequest -Uri "https://archive.apache.org/dist/maven/maven-3/3.9.9/binaries/apache-maven-3.9.9-bin.zip" -OutFile "C:\Maven\maven.zip"

# Décompresser
Expand-Archive -Path "C:\Maven\maven.zip" -DestinationPath "C:\Maven" -Force

# Ajouter au PATH
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"

# Vérifier
mvn -version
```

### 4️⃣ Sur le PC #2 : Compiler le projet

```powershell
cd [chemin_vers_Projet_transversale]
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
mvn clean compile
```

---

## 🚀 Test du système complet

### Démarrage dans l'ordre

#### 1. Sur PC #2 : Lancer le récepteur

```powershell
cd d:\Cours\Projet_transversale
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
mvn exec:java "-Dexec.mainClass=com.microbit.Recepteur"
```

**Entrer le port COM** du micro:bit #2 (ex : `COM4`)

L'application affiche :
```
╔═══════════════════════════════════════════╗
║  RÉCEPTEUR PC #2 ← micro:bit #2          ║
╚═══════════════════════════════════════════╝

=== Ports série disponibles ===
1. COM4 - Périphérique série USB (COM4)
================================

Entrez le port COM du micro:bit #2 (ex: COM4) : COM4
✓ Port COM4 ouvert avec succès
✓ Micro:bit prêt

▶ En attente de données du micro:bit #2...

📌 Appuyez sur Ctrl+C pour arrêter

════════════════════════════════════════════
```

Le PC #2 est maintenant **en écoute**.

#### 2. Sur PC #1 : Lancer l'émetteur

```powershell
cd d:\Cours\Projet_transversale
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
mvn exec:java "-Dexec.mainClass=com.microbit.TestSimple"
```

**Entrer le port COM** du micro:bit #1 (ex : `COM6`)

L'application commence à envoyer des données.

---

## ✅ Vérification du fonctionnement

### Sur le PC #1 (Émetteur)

Console :
```
--- Test 1 : Nombres simples ---
📤 Envoi : 0
📤 Envoi : 1
📤 Envoi : 2
...
```

micro:bit #1 :
- Affiche les valeurs transitoirement
- Clignote quand il reçoit des ACK en radio

### Sur le PC #2 (Récepteur)

Console :
```
📥 [09:45:12] Message #1 : 0
   └─ Valeur: 0

📥 [09:45:14] Message #2 : 1
   └─ Valeur: 1

📥 [09:45:16] Message #3 : SPEED;0
   ├─ Type  : SPEED
   └─ Valeur: 0

📥 [09:45:18] Message #4 : SPEED;10
   ├─ Type  : SPEED
   └─ Valeur: 10
...
```

micro:bit #2 :
- Affiche ✓ à chaque réception radio
- Affiche les valeurs sur l'écran LED

### Flux complet observé

1. PC #1 envoie `SPEED;42`
2. micro:bit #1 reçoit et transmet en radio
3. micro:bit #2 reçoit en radio et :
   - Affiche `42` sur ses LEDs
   - Envoie `SPEED;42` au PC #2 via série ✅
   - Renvoie `ACK;SPEED;42` en radio
4. PC #2 affiche le message reçu ✅
5. micro:bit #1 reçoit l'ACK et le renvoie à PC #1
6. PC #1 affiche l'ACK (avec `Main.java`)

---

## 📊 Commandes de lancement

### PC #1 - Émetteur (TestSimple)

```powershell
# Test simple avec affichage
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
mvn exec:java "-Dexec.mainClass=com.microbit.TestSimple"
```

### PC #1 - Émetteur complet (Main avec ACK)

```powershell
# Application complète avec réception des ACK
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
mvn exec:java "-Dexec.mainClass=com.microbit.Main"
```

### PC #2 - Récepteur

```powershell
# Récepteur en écoute continue
$env:Path += ";C:\Maven\apache-maven-3.9.9\bin"
mvn exec:java "-Dexec.mainClass=com.microbit.Recepteur"
```

---

## 🔧 Modification du code micro:bit #2

### Ancien code (micro:bit-2-recepteur.ts)
❌ N'envoie **PAS** en série USB vers le PC #2

### Nouveau code (microbit-2-recepteur-avec-serie.ts)
✅ Envoie en série USB vers le PC #2 avec `serial.writeLine(...)`

**Lignes ajoutées** :
```typescript
// Après avoir reçu et affiché la valeur
serial.writeLine(messageType + ";" + valueStr)  // Envoi vers PC #2
```

⚠️ **Tu DOIS reflasher le micro:bit #2 avec le nouveau code !**

---

## 🐛 Dépannage

### PC #2 ne reçoit rien

**Vérifications** :
1. Le micro:bit #2 est bien flashé avec `microbit-2-recepteur-avec-serie.ts` ?
2. Le port COM est correct ?
3. L'application `Recepteur` est bien lancée AVANT `TestSimple` ?
4. La communication radio fonctionne (micro:bit #2 affiche les nombres) ?

**Test manuel** :
Sur PC #1, envoyer manuellement via PowerShell au micro:bit #1 :
```powershell
$port = new-Object System.IO.Ports.SerialPort COM6,115200,None,8,one
$port.open()
$port.WriteLine("TEST;99")
Start-Sleep -Seconds 2
$port.Close()
```

Le PC #2 devrait afficher `TEST;99`.

### Le micro:bit #2 n'envoie pas en série

**Cause** : Code pas à jour

**Solution** : Reflasher avec `microbit-2-recepteur-avec-serie.ts`

### Ports COM occupés

**Solution** : Fermer MakeCode, Serial Monitor, autres programmes

---

## 📈 Scénarios d'utilisation

### Scénario 1 : Surveillance à distance
- PC #1 = Station de contrôle (envoie des commandes)
- PC #2 = Station de monitoring (reçoit et log les données)

### Scénario 2 : Système distribué
- PC #1 = Simulateur (génère des données capteurs)
- PC #2 = Analyseur (traite et affiche les données en temps réel)

### Scénario 3 : Communication inter-bureaux
- Les deux PC peuvent être dans des pièces différentes
- Portée radio micro:bit : 20-70 mètres

---

## 🎓 Points techniques importants

### Baudrate
**Les deux micro:bits ET les deux PC doivent utiliser 115200 bauds**

### Groupe radio
**Les deux micro:bits doivent être sur le même groupe** (1 par défaut)

### Délimiteur série
**Tous les messages doivent se terminer par `\n`**
- Java : automatique avec `MicrobitLink.sendMessage()`
- micro:bit : automatique avec `serial.writeLine()`

### Format des messages
**Cohérent sur toute la chaîne** :
- `VALEUR` (nombre simple)
- `TYPE;VALEUR` (message formaté)

---

## ✅ Checklist complète

### PC #1
- [ ] micro:bit #1 flashé avec `microbit-1-passerelle.ts`
- [ ] micro:bit #1 branché en USB
- [ ] Port COM identifié (ex : COM6)
- [ ] Maven installé et compilé
- [ ] Application `TestSimple` ou `Main` prête

### PC #2
- [ ] micro:bit #2 flashé avec `microbit-2-recepteur-avec-serie.ts` ⚠️
- [ ] micro:bit #2 branché en USB
- [ ] Port COM identifié (ex : COM4)
- [ ] Maven installé
- [ ] Projet copié et compilé
- [ ] Application `Recepteur` prête

### Test
- [ ] Lancer `Recepteur` sur PC #2 AVANT
- [ ] Lancer `TestSimple` sur PC #1 APRÈS
- [ ] Vérifier réception sur PC #2
- [ ] Vérifier affichage sur les deux micro:bits

---

## 🎉 Test réussi si...

✅ PC #1 envoie : `SPEED;42`
✅ micro:bit #1 affiche transitoirement : `42`
✅ micro:bit #2 affiche : `42`
✅ PC #2 reçoit et affiche : `SPEED;42`
✅ micro:bit #1 reçoit ACK et le renvoie à PC #1 (avec `Main.java`)

**Félicitations, ton système complet fonctionne !** 🎊
