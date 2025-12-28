@echo off
echo 📦 Installation automatique de Maven...
echo.

REM Créer le dossier Maven dans Program Files
set MAVEN_HOME=C:\Program Files\Apache\Maven
set MAVEN_VERSION=3.9.6

echo 🔍 Vérification si Maven est déjà installé...
if exist "%MAVEN_HOME%" (
    echo ✅ Maven semble déjà installé dans %MAVEN_HOME%
    echo 🔧 Vérification de la configuration PATH...
    goto :configure_path
)

echo 📁 Création du dossier Maven...
mkdir "%MAVEN_HOME%" 2>nul

echo 📥 Téléchargement de Maven %MAVEN_VERSION%...
echo ⚠️  ATTENTION: Ce script va télécharger Maven depuis Apache.org
echo.
echo 🌐 URL: https://archive.apache.org/dist/maven/maven-3/%MAVEN_VERSION%/binaries/apache-maven-%MAVEN_VERSION%-bin.zip
echo.
echo 📋 Instructions manuelles:
echo 1. Ouvrez votre navigateur
echo 2. Allez sur: https://maven.apache.org/download.cgi
echo 3. Téléchargez "Binary zip archive" (apache-maven-%MAVEN_VERSION%-bin.zip)
echo 4. Extrayez le contenu dans: %MAVEN_HOME%
echo 5. Relancez ce script pour configurer le PATH
echo.
echo 💡 Alternative rapide: Utilisez run.bat (version simple sans Maven)
echo.
pause

REM Vérifier si l'utilisateur a installé Maven manuellement
if not exist "%MAVEN_HOME%\bin\mvn.cmd" (
    echo ❌ Maven n'a pas été trouvé dans %MAVEN_HOME%
    echo 📝 Assurez-vous d'avoir extrait Maven dans ce dossier
    echo.
    echo 🔄 Autre option: Installer Chocolatey puis Maven
    echo    1. Ouvrez PowerShell en tant qu'administrateur
    echo    2. Exécutez: Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
    echo    3. Puis: choco install maven
    echo.
    pause
    exit /b 1
)

:configure_path
echo 🔧 Configuration du PATH système...

REM Vérifier si Maven est dans le PATH
mvn --version >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✅ Maven est déjà configuré et fonctionnel!
    mvn --version
    echo.
    echo 🎉 Vous pouvez maintenant utiliser run-maven.bat
    pause
    exit /b 0
)

echo ⚠️  Maven n'est pas dans le PATH système
echo.
echo 📝 Configuration manuelle requise:
echo 1. Ouvrez "Variables d'environnement système"
echo    - Tapez "env" dans le menu Démarrer
echo    - Cliquez sur "Modifier les variables d'environnement système"
echo 2. Cliquez sur "Variables d'environnement..."
echo 3. Dans "Variables système", trouvez "Path" et cliquez "Modifier..."
echo 4. Cliquez "Nouveau" et ajoutez: %MAVEN_HOME%\bin
echo 5. Cliquez "OK" sur toutes les fenêtres
echo 6. Redémarrez votre invite de commande
echo.
echo 💡 Ou utilisez run.bat (version simple qui fonctionne déjà)
echo.
pause