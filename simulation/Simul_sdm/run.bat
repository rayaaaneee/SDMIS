@echo off
echo Compilation du simulateur de camions...

REM Créer le dossier de sortie
if not exist "build" mkdir build

REM Détection automatique de Java (portable pour Git)
set JAVA_CMD=java
set JAVAC_CMD=javac

REM Essayer d'abord le Java système
javac -version >nul 2>&1
if %errorlevel% equ 0 (
    echo Utilisation du Java système
    set JAVA_CMD=java
    set JAVAC_CMD=javac
) else (
    REM Fallback vers IntelliJ si disponible
    if exist "C:\Program Files\JetBrains\IntelliJ IDEA Community Edition 2024.3\jbr\bin\javac.exe" (
        echo Java système non trouvé, utilisation d'IntelliJ
        set JAVA_CMD="C:\Program Files\JetBrains\IntelliJ IDEA Community Edition 2024.3\jbr\bin\java.exe"
        set JAVAC_CMD="C:\Program Files\JetBrains\IntelliJ IDEA Community Edition 2024.3\jbr\bin\javac.exe"
    ) else (
        echo ERREUR: Aucun Java trouvé!
        echo Veuillez installer Java ou IntelliJ IDEA
        pause
        exit /b 1
    )
)

REM Compilation
echo Compilation avec %JAVAC_CMD%...
%JAVAC_CMD% -d build src\fr\cpe\sdmis\sim\*.java src\fr\cpe\sdmis\sim\gui\*.java src\fr\cpe\sdmis\sim\model\*.java src\fr\cpe\sdmis\sim\api\*.java

if %errorlevel% neq 0 (
    echo Erreur de compilation!
    pause
    exit /b 1
)

echo Compilation réussie!
echo Lancement du simulateur...

REM Lancement
%JAVA_CMD% -cp build fr.cpe.sdmis.sim.App

pause