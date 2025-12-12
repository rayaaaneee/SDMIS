@echo off
echo Compilation du simulateur de camions...

REM Créer le dossier de sortie
if not exist "build" mkdir build

REM Compiler tous les fichiers Java avec le JDK d'IntelliJ
"C:\Program Files\JetBrains\IntelliJ IDEA Community Edition 2024.3\jbr\bin\javac.exe" -d build src\fr\cpe\sdmis\sim\*.java src\fr\cpe\sdmis\sim\gui\*.java src\fr\cpe\sdmis\sim\model\*.java src\fr\cpe\sdmis\sim\api\*.java

if %errorlevel% neq 0 (
    echo Erreur de compilation!
    pause
    exit /b 1
)

echo Compilation réussie!
echo Lancement du simulateur...

REM Lancer l'application avec le Java d'IntelliJ
"C:\Program Files\JetBrains\IntelliJ IDEA Community Edition 2024.3\jbr\bin\java.exe" -cp build fr.cpe.sdmis.sim.App

pause