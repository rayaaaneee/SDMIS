@echo off
echo 🚀 Installation rapide de Maven...
echo.

REM Vérifier si Maven est déjà installé
mvn --version >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo ✅ Maven est déjà installé!
    mvn --version
    echo.
    echo 🎉 Vous pouvez utiliser: run-maven.bat
    pause
    exit /b 0
)

echo 📋 Instructions d'installation Maven:
echo.
echo 1️⃣ Ouvrez votre navigateur
echo 2️⃣ Allez sur: https://maven.apache.org/download.cgi
echo 3️⃣ Téléchargez "Binary zip archive" (apache-maven-3.9.6-bin.zip)
echo 4️⃣ Créez le dossier: C:\Program Files\Apache\Maven
echo 5️⃣ Extrayez le ZIP dans ce dossier
echo 6️⃣ Ajoutez au PATH: C:\Program Files\Apache\Maven\bin
echo.
echo 💡 Alternative: Utilisez run.bat (fonctionne déjà sans Maven)
echo.
echo ⚡ Installation automatique avec Chocolatey:
echo    1. Ouvrez PowerShell en tant qu'administrateur
echo    2. Copiez-collez cette commande:
echo.
echo Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
echo.
echo    3. Puis: choco install maven
echo.
pause