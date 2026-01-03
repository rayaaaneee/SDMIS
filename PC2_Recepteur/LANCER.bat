@echo off
echo ========================================
echo   RECEPTEUR PC #2 - Lancement
echo ========================================
echo.

REM Ajouter Maven au PATH
set PATH=%PATH%;C:\Maven\apache-maven-3.9.9\bin

REM Vérifier que Maven est installé
where mvn >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERREUR] Maven n'est pas installe ou pas dans le PATH
    echo.
    echo Veuillez installer Maven avec la commande PowerShell :
    echo   New-Item -ItemType Directory -Path "C:\Maven" -Force
    echo   Invoke-WebRequest -Uri "https://archive.apache.org/dist/maven/maven-3/3.9.9/binaries/apache-maven-3.9.9-bin.zip" -OutFile "C:\Maven\maven.zip"
    echo   Expand-Archive -Path "C:\Maven\maven.zip" -DestinationPath "C:\Maven" -Force
    echo.
    pause
    exit /b 1
)

echo [OK] Maven detecte
echo.

REM Lancer l'application
echo Lancement de l'application recepteur...
echo.
mvn exec:java -Dexec.mainClass=com.microbit.Recepteur

pause
