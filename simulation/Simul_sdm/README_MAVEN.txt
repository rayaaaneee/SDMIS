═══════════════════════════════════════════════════════════════
  🗺️  INSTALLATION MAVEN POUR OPENSTREETMAP
═══════════════════════════════════════════════════════════════

📌 SITUATION ACTUELLE:
   ✅ Java 8 installé
   ✅ Version simple fonctionne (run.bat)
   ❌ Maven pas encore installé
   ❌ OpenStreetMap pas disponible

═══════════════════════════════════════════════════════════════
  ⚡ OPTION 1: UTILISER LA VERSION SIMPLE (RECOMMANDÉ)
═══════════════════════════════════════════════════════════════

La version simple fonctionne PARFAITEMENT sans Maven:

1. Double-cliquez sur: run.bat
2. C'est tout! ✅

Fonctionnalités disponibles:
✅ Simulation 1 minute avec mouvements réalistes
✅ Traces colorées en temps réel
✅ Gestion complète des incidents
✅ Interface moderne avec onglets
✅ Carte avec grille et repères de Lyon
✅ Compatible GitLab et partage

═══════════════════════════════════════════════════════════════
  🗺️  OPTION 2: INSTALLER MAVEN POUR OPENSTREETMAP
═══════════════════════════════════════════════════════════════

Si vous voulez la vraie carte OpenStreetMap interactive:

┌─────────────────────────────────────────────────────────────┐
│ MÉTHODE A: Installation automatique (5 minutes)            │
└─────────────────────────────────────────────────────────────┘

1. Ouvrez PowerShell EN TANT QU'ADMINISTRATEUR
   → Clic droit sur menu Démarrer
   → "Windows PowerShell (Admin)"

2. Installez Chocolatey (gestionnaire de paquets):
   
   Copiez-collez cette commande:
   
   Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))

3. Installez Maven:
   
   choco install maven

4. Redémarrez votre terminal

5. Testez:
   
   mvn --version

6. Lancez avec OpenStreetMap:
   
   cd simulation\Simul_sdm
   .\run-maven.bat

┌─────────────────────────────────────────────────────────────┐
│ MÉTHODE B: Installation manuelle (10 minutes)              │
└─────────────────────────────────────────────────────────────┘

1. Téléchargez Maven:
   → Allez sur: https://maven.apache.org/download.cgi
   → Téléchargez "Binary zip archive"
   → Fichier: apache-maven-3.9.6-bin.zip (~9MB)

2. Installez Maven:
   → Créez le dossier: C:\Program Files\Apache\Maven
   → Extrayez le ZIP dans ce dossier
   → Vérifiez: C:\Program Files\Apache\Maven\bin\mvn.cmd existe

3. Configurez le PATH:
   → Tapez "env" dans le menu Démarrer
   → "Modifier les variables d'environnement système"
   → "Variables d'environnement..."
   → Dans "Variables système", trouvez "Path"
   → "Modifier..." → "Nouveau"
   → Ajoutez: C:\Program Files\Apache\Maven\bin
   → OK sur toutes les fenêtres

4. Redémarrez votre terminal

5. Testez:
   
   mvn --version

6. Lancez avec OpenStreetMap:
   
   cd simulation\Simul_sdm
   .\run-maven.bat

═══════════════════════════════════════════════════════════════
  📊 COMPARAISON DES VERSIONS
═══════════════════════════════════════════════════════════════

┌──────────────────┬─────────────────┬──────────────────────┐
│ Fonctionnalité   │ run.bat         │ run-maven.bat        │
├──────────────────┼─────────────────┼──────────────────────┤
│ Installation     │ ✅ Aucune       │ ⚠️  Maven requis     │
│ Carte            │ 🔲 Grille       │ 🗺️  OpenStreetMap   │
│ Simulation       │ ✅ Complète     │ ✅ Complète          │
│ Incidents        │ ✅ Complets     │ ✅ Complets          │
│ Traces           │ ✅ Temps réel   │ ✅ Temps réel        │
│ Performance      │ ✅ Rapide       │ ✅ Fluide            │
│ GitLab           │ ✅ Compatible   │ ❌ Dépendances       │
│ Taille           │ ✅ Légère       │ ⚠️  +5MB deps        │
└──────────────────┴─────────────────┴──────────────────────┘

═══════════════════════════════════════════════════════════════
  💡 RECOMMANDATIONS
═══════════════════════════════════════════════════════════════

Pour le développement local:
→ Installez Maven si vous voulez la vraie carte

Pour GitLab / partage:
→ Utilisez run.bat (toujours compatible)

Pour une démo rapide:
→ run.bat fonctionne immédiatement

Pour impressionner:
→ run-maven.bat avec vraie carte OpenStreetMap

═══════════════════════════════════════════════════════════════
  🔧 DÉPANNAGE
═══════════════════════════════════════════════════════════════

"mvn n'est pas reconnu"
→ PATH pas configuré, redémarrez le terminal
→ Ou utilisez run.bat

"Erreur de compilation Maven"
→ Vérifiez votre connexion internet
→ Première fois: télécharge ~5MB de dépendances
→ Ou utilisez run.bat

"Droits administrateur requis"
→ Ouvrez PowerShell en Admin
→ Ou utilisez run.bat (pas besoin d'admin)

═══════════════════════════════════════════════════════════════
  📞 AIDE RAPIDE
═══════════════════════════════════════════════════════════════

Scripts disponibles:
• run.bat                  → Version simple (fonctionne toujours)
• run-maven.bat            → Version OpenStreetMap (Maven requis)
• quick-install-maven.bat  → Guide d'installation
• INSTALLER_MAVEN.md       → Documentation complète

Documentation:
• CARTE_OPENSTREETMAP.md   → Détails techniques
• README_MAVEN.txt         → Ce fichier

═══════════════════════════════════════════════════════════════