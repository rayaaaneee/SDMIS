# 🧪 Tutoriel : Test avec 1 seul micro:bit

Comme tu n'as qu'un micro:bit pour l'instant, on va tester la communication **PC ↔ micro:bit** uniquement.

---

## 📋 Prérequis

### 1. Installer Java (si pas déjà fait)
- Télécharger Java JDK 8+ : https://adoptium.net/
- Installer et vérifier :
  ```powershell
  java -version
  ```

### 2. Installer Maven
**Option A : Via Chocolatey (recommandé)**
```powershell
# Installer Chocolatey si pas déjà fait (en Admin)
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))

# Installer Maven
choco install maven -y
```

**Option B : Manuel**
1. Télécharger : https://maven.apache.org/download.cgi
2. Extraire dans `C:\Maven`
3. Ajouter au PATH : `C:\Maven\bin`
4. Redémarrer PowerShell
5. Vérifier : `mvn -version`

---

## 🎯 Étape 1 : Préparer le micro:bit

### 1.1. Flasher le code passerelle

1. Ouvrir https://makecode.microbit.org/
2. Créer un nouveau projet : **"Test-Passerelle"**
3. Cliquer sur **"JavaScript"** (en haut)
4. **Copier tout le contenu** du fichier `microbit-1-passerelle.ts`
5. **Coller** dans l'éditeur (remplacer tout)
6. Cliquer sur **"Télécharger"** → fichier `.hex` téléchargé
7. Brancher le micro:bit en USB
8. Copier le fichier `.hex` sur le lecteur **MICROBIT**
9. Attendre que la LED jaune arrête de clignoter
10. Le micro:bit affiche **"M1"** puis s'efface

✅ Ton micro:bit est prêt !

---

## 🎯 Étape 2 : Identifier le port COM

### 2.1. Trouver le port du micro:bit

```powershell
# Lister les ports COM disponibles
[System.IO.Ports.SerialPort]::getportnames()
```

Tu verras quelque chose comme :
```
COM3
COM4
COM5
```

Le micro:bit est généralement sur **COM3** ou **COM4**.

### 2.2. Alternative : Gestionnaire de périphériques
1. `Win + X` → **Gestionnaire de périphériques**
2. Développer **"Ports (COM et LPT)"**
3. Chercher **"USB Serial Device (COMx)"** ou **"mbed Serial Port (COMx)"**
4. Noter le numéro (ex : COM4)

---

## 🎯 Étape 3 : Tester avec un terminal série (avant Java)

Avant de compiler Java, on teste que le micro:bit reçoit bien les données.

### 3.1. Via PowerShell (méthode simple)

```powershell
# Remplace COM4 par ton port
$port = new-Object System.IO.Ports.SerialPort COM4,115200,None,8,one
$port.open()

# Envoyer un nombre
$port.WriteLine("42")
Start-Sleep -Milliseconds 500

# Envoyer un message formaté
$port.WriteLine("SPEED;75")
Start-Sleep -Milliseconds 500

$port.WriteLine("TEMP;23")
Start-Sleep -Milliseconds 500

# Fermer
$port.Close()
```

**Que doit-il se passer ?**
- Le micro:bit affiche brièvement ◇ (diamant) à chaque réception
- Comme il n'y a pas de micro:bit #2, rien ne s'affiche de plus (c'est normal !)

### 3.2. Via PuTTY (méthode graphique)

1. Télécharger PuTTY : https://www.putty.org/
2. Lancer PuTTY
3. Sélectionner **"Serial"**
4. Port : **COM4** (ou ton port)
5. Speed : **115200**
6. Cliquer **"Open"**
7. Taper : `42` puis **Enter**
8. Observer le micro:bit (◇ doit s'afficher brièvement)

---

## 🎯 Étape 4 : Compiler et tester le projet Java

### 4.1. Compiler le projet

```powershell
cd d:\Cours\Projet_transversale
mvn clean compile
```

### 4.2. Version simplifiée pour test avec 1 micro:bit

Je vais créer une version de test qui montre juste l'envoi sans attendre de retour.

Exécute cette commande :
```powershell
mvn exec:java -Dexec.mainClass="com.microbit.Main"
```

### 4.3. Ce qui va se passer

1. L'application liste les ports COM disponibles
2. Elle te demande d'entrer le port (ex : `COM4`)
3. Elle envoie des messages `SPEED;X` toutes les 500ms
4. Tu verras dans la console :
   ```
   📤 Envoi : SPEED;0
   📤 Envoi : SPEED;5
   📤 Envoi : SPEED;10
   ...
   ```
5. Sur le micro:bit :
   - Le ◇ clignote à chaque réception
   - Il transmet en radio (mais personne n'écoute pour l'instant)

---

## 🎯 Étape 5 : Simulation du micro:bit #2 (optionnel)

Si tu veux voir ce que recevrait le micro:bit #2, tu peux utiliser le **simulateur MakeCode** :

1. Retourner sur https://makecode.microbit.org/
2. Créer un nouveau projet : **"Test-Recepteur"**
3. Copier le contenu de `microbit-2-recepteur.ts`
4. Cliquer sur le **simulateur** à gauche
5. Il écoute les messages radio du groupe 1
6. Dans l'éditeur, tu peux cliquer sur **"Simuler"** → **"Envoyer Radio"**
7. Taper `SPEED;42` et envoyer
8. Le simulateur devrait afficher **42**

⚠️ **Attention** : Le simulateur ne peut pas recevoir du vrai micro:bit physique. C'est juste pour tester la logique du code.

---

## 🎯 Résumé du test avec 1 micro:bit

### ✅ Ce qui fonctionne :
- PC → micro:bit #1 (via série USB) ✓
- micro:bit #1 affiche ◇ à la réception ✓
- micro:bit #1 transmet en radio (mais personne n'écoute) ✓

### ⏳ Ce qui manque (en attendant le 2ème micro:bit) :
- micro:bit #2 reçoit en radio ✗
- micro:bit #2 affiche le nombre ✗
- micro:bit #2 renvoie ACK ✗
- PC reçoit les ACK ✗

---

## 🚀 Prochaines étapes

Quand tu auras le **2ème micro:bit** :

1. Flasher le code `microbit-2-recepteur.ts` dessus
2. L'allumer (avec batterie ou USB)
3. Relancer l'application Java
4. Tu verras :
   - micro:bit #1 : clignote ◇ (réception série)
   - micro:bit #2 : affiche les nombres reçus
   - Console Java : affiche les ACK reçus

---

## 🐛 Problèmes courants

| Problème | Solution |
|----------|----------|
| `mvn` non reconnu | Installer Maven (voir Étape 1.2) |
| Port COM occupé | Fermer MakeCode, PuTTY, Serial Monitor |
| Rien ne se passe | Vérifier le bon port COM |
| micro:bit ne répond pas | Revérifier le flash du code |
| Erreur compilation Java | Vérifier que Java est installé : `java -version` |

---

## 📞 Besoin d'aide ?

Si tu as un problème :
1. Note l'erreur exacte
2. Vérifie les étapes ci-dessus
3. Teste d'abord avec PowerShell/PuTTY avant Java
