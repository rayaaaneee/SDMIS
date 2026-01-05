@echo off
echo Test rapide du simulateur...

REM Compiler
"C:\Program Files\JetBrains\IntelliJ IDEA Community Edition 2024.3\jbr\bin\javac.exe" -d build src\fr\cpe\sdmis\sim\*.java src\fr\cpe\sdmis\sim\gui\*.java src\fr\cpe\sdmis\sim\model\*.java src\fr\cpe\sdmis\sim\api\*.java

if %errorlevel% neq 0 (
    echo Erreur de compilation!
    pause
    exit /b 1
)

echo Compilation réussie!
echo Test de l'API...

REM Test rapide de l'API
curl -s http://localhost:8081/api/vehicules > nul
if %errorlevel% neq 0 (
    echo Erreur: API non accessible sur http://localhost:8081
    echo Vérifiez que docker-compose up -d a été exécuté
    pause
    exit /b 1
)

echo API accessible!
echo Lancement du simulateur...

REM Lancer l'application
"C:\Program Files\JetBrains\IntelliJ IDEA Community Edition 2024.3\jbr\bin\java.exe" -cp build fr.cpe.sdmis.sim.App

pause