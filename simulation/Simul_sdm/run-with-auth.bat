@echo off
echo ========================================
echo   SDMIS Simulator with Keycloak Auth
echo ========================================
echo.

REM Set Keycloak configuration
set KEYCLOAK_BASE_URL=http://localhost:8080/auth
set KEYCLOAK_REALM=sdmis-realm
set KEYCLOAK_CLIENT_ID=sdmis-simulator
set KEYCLOAK_CLIENT_SECRET=Qm153qv1Hh73qNlAULedlQS6pdFCGxWJ

REM Note: Using client_credentials grant (no username/password needed)

echo Starting simulator with authentication...
echo Using client: %KEYCLOAK_CLIENT_ID%
echo.

REM Créer les dossiers de sortie et libs
if not exist "build" mkdir build
if not exist "libs" mkdir libs

REM Télécharger les dépendances si nécessaires
if not exist "libs\amqp-client-5.20.0.jar" (
    echo Téléchargement de RabbitMQ client...
    powershell -Command "Invoke-WebRequest -Uri 'https://repo1.maven.org/maven2/com/rabbitmq/amqp-client/5.20.0/amqp-client-5.20.0.jar' -OutFile 'libs\amqp-client-5.20.0.jar'"
)
if not exist "libs\gson-2.10.1.jar" (
    echo Téléchargement de Gson...
    powershell -Command "Invoke-WebRequest -Uri 'https://repo1.maven.org/maven2/com/google/code/gson/gson/2.10.1/gson-2.10.1.jar' -OutFile 'libs\gson-2.10.1.jar'"
)
if not exist "libs\slf4j-api-1.7.36.jar" (
    echo Téléchargement de SLF4J API...
    powershell -Command "Invoke-WebRequest -Uri 'https://repo1.maven.org/maven2/org/slf4j/slf4j-api/1.7.36/slf4j-api-1.7.36.jar' -OutFile 'libs\slf4j-api-1.7.36.jar'"
)
if not exist "libs\slf4j-simple-1.7.36.jar" (
    echo Téléchargement de SLF4J Simple...
    powershell -Command "Invoke-WebRequest -Uri 'https://repo1.maven.org/maven2/org/slf4j/slf4j-simple/1.7.36/slf4j-simple-1.7.36.jar' -OutFile 'libs\slf4j-simple-1.7.36.jar'"
)

set CLASSPATH=libs\amqp-client-5.20.0.jar;libs\gson-2.10.1.jar;libs\slf4j-api-1.7.36.jar;libs\slf4j-simple-1.7.36.jar;libs\josm-tested.jar;libs\jSerialComm-2.11.0.jar

REM Détection automatique de Java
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
%JAVAC_CMD% -encoding UTF-8 -cp "%CLASSPATH%" -d build src\fr\cpe\sdmis\sim\*.java src\fr\cpe\sdmis\sim\gui\*.java src\fr\cpe\sdmis\sim\model\*.java src\fr\cpe\sdmis\sim\api\*.java src\fr\cpe\sdmis\sim\auth\*.java src\fr\cpe\sdmis\sim\rabbitmq\*.java src\fr\cpe\sdmis\sim\utils\*.java src-maven\fr\cpe\sdmis\sim\gui\*.java 

if %errorlevel% neq 0 (
    echo Erreur de compilation!
    pause
    exit /b 1
)

echo Compilation réussie!
echo.
echo 🔐 Keycloak Config:
echo    Base URL: %KEYCLOAK_BASE_URL%
echo    Realm: %KEYCLOAK_REALM%
echo    Client: %KEYCLOAK_CLIENT_ID%
echo    Grant: client_credentials
echo.
echo Lancement du simulateur avec authentification...

REM Lancement avec classpath incluant les libs
%JAVA_CMD% -cp "build;%CLASSPATH%" fr.cpe.sdmis.sim.App

pause