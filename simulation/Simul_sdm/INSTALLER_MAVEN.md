# 🛠️ Guide d'installation Maven pour OpenStreetMap

## 🎯 Objectif
Installer Maven pour activer la carte OpenStreetMap interactive dans le simulateur.

## ⚡ Installation rapide (recommandée)

### Option 1: Script automatique PowerShell
1. **Ouvrez PowerShell en tant qu'administrateur**
   - Clic droit sur le menu Démarrer → "Windows PowerShell (Admin)"
   
2. **Naviguez vers le dossier du projet**
   ```powershell
   cd "C:\Users\mikael.gagaa\Desktop\SEMESTRE7\Final_sdmis\sdmis_sem7\simulation\Simul_sdm"
   ```

3. **Exécutez le script d'installation**
   ```powershell
   .\install-maven.ps1
   ```

### Option 2: Script batch simple
1. **Double-cliquez sur** `install-maven.bat`
2. **Suivez les instructions** affichées

## 📋 Installation manuelle (si les scripts échouent)

### Étape 1: Télécharger Maven
1. Allez sur: https://maven.apache.org/download.cgi
2. Téléchargez **"Binary zip archive"** (apache-maven-3.9.6-bin.zip)
3. Taille: ~9MB

### Étape 2: Installer Maven
1. **Créez le dossier**: `C:\Program Files\Apache\Maven`
2. **Extrayez** le contenu du ZIP dans ce dossier
3. **Vérifiez** que vous avez: `C:\Program Files\Apache\Maven\bin\mvn.cmd`

### Étape 3: Configurer le PATH
1. **Ouvrez les variables d'environnement**:
   - Tapez `env` dans le menu Démarrer
   - Cliquez sur "Modifier les variables d'environnement système"
   
2. **Modifiez le PATH**:
   - Cliquez sur "Variables d'environnement..."
   - Dans "Variables système", trouvez "Path" et cliquez "Modifier..."
   - Cliquez "Nouveau" et ajoutez: `C:\Program Files\Apache\Maven\bin`
   - Cliquez "OK" sur toutes les fenêtres

3. **Redémarrez** votre invite de commande

### Étape 4: Vérifier l'installation
```cmd
mvn --version
```

## 🚀 Utilisation après installation

### Lancer avec OpenStreetMap
```cmd
cd simulation\Simul_sdm
.\run-maven.bat
```

### Lancer version simple (toujours disponible)
```cmd
cd simulation\Simul_sdm
.\run.bat
```

## 🔧 Dépannage

### "mvn n'est pas reconnu"
➡️ Le PATH n'est pas configuré correctement
- Vérifiez que `C:\Program Files\Apache\Maven\bin` est dans le PATH
- Redémarrez votre terminal

### "Erreur de téléchargement"
➡️ Problème de connexion internet
- Téléchargez Maven manuellement depuis le site officiel
- Utilisez `run.bat` (version simple) en attendant

### "Droits administrateur requis"
➡️ Ouvrez PowerShell en tant qu'administrateur
- Clic droit sur le menu Démarrer → "Windows PowerShell (Admin)"

### "Compilation Maven échoue"
➡️ Vérifiez votre connexion internet (téléchargement des dépendances)
- Première compilation: ~5MB de dépendances à télécharger
- Utilisez `run.bat` si problème persistant

## 💡 Alternatives

### Si Maven pose problème
La version simple fonctionne parfaitement sans Maven:
```cmd
.\run.bat
```
- ✅ Aucune installation requise
- ✅ Compatible GitLab
- ✅ Toutes les fonctionnalités (simulation, incidents, etc.)
- 🔲 Carte simple au lieu d'OpenStreetMap

### Gestionnaires de paquets (optionnel)
Si vous voulez installer des outils facilement à l'avenir:

**Chocolatey** (recommandé):
```powershell
# Dans PowerShell Admin
Set-ExecutionPolicy Bypass -Scope Process -Force
iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
choco install maven
```

**Scoop** (alternative):
```powershell
# Dans PowerShell normal
iwr -useb get.scoop.sh | iex
scoop install maven
```

## 📊 Comparaison des versions

| Fonctionnalité | run.bat | run-maven.bat |
|---|---|---|
| Installation | ✅ Aucune | ⚠️ Maven requis |
| Carte | 🔲 Grille simple | 🗺️ OpenStreetMap |
| Compatibilité | ✅ 100% | ⚠️ Dépendances |
| Performance | ✅ Rapide | ✅ Fluide |
| Simulation | ✅ Complète | ✅ Complète |
| Incidents | ✅ Complets | ✅ Complets |

## 🎉 Résultat attendu

Après installation réussie de Maven:
- ✅ `mvn --version` fonctionne
- ✅ `.\run-maven.bat` lance l'app avec OpenStreetMap
- ✅ Carte interactive de Lyon avec vraies rues
- ✅ Marqueurs véhicules/incidents sur vraie carte
- ✅ Traces de simulation en temps réel