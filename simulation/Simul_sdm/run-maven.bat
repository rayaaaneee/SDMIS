@echo off
echo 🗺️ Lancement avec OpenStreetMap (Maven requis)...

REM Vérifier si Maven est installé
where mvn >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Maven n'est pas installé ou pas dans le PATH
    echo 📥 Téléchargez Maven depuis: https://maven.apache.org/download.cgi
    echo.
    echo 💡 Alternative: utilisez run.bat pour la version simple sans dépendances
    pause
    exit /b 1
)

echo 📦 Téléchargement des dépendances et compilation...
mvn clean compile

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Erreur de compilation Maven!
    echo.
    echo 💡 Alternative: utilisez run.bat pour la version simple sans dépendances
    pause
    exit /b 1
)

echo 🎯 Lancement du simulateur avec carte OpenStreetMap...
mvn exec:java -Dexec.mainClass="fr.cpe.sdmis.sim.Main" -Dexec.args=""

if %ERRORLEVEL% NEQ 0 (
    echo ❌ Erreur d'exécution
    echo.
    echo 💡 Alternative: utilisez run.bat pour la version simple sans dépendances
)

pause