@echo off
title SDMIS - Simulation
cls

echo ========================================================
echo   SIMULATEUR SDMIS - FIX JAVA VERSION
echo ========================================================

:: --- 1. FORCER JAVA 21  ---
:: Vos logs indiquent que ce dossier existe. Cela evite les bugs de Java 25.
set JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-21.0.7.6-hotspot
set PATH=%JAVA_HOME%\bin;%PATH%

echo Utilisation de Java :
java -version
echo.

:: --- 2. CONFIGURATION KEYCLOAK ---
set KEYCLOAK_BASE_URL=http://localhost:8080
set KEYCLOAK_REALM=sdmis-realm
set KEYCLOAK_CLIENT_ID=sdmis-simulator
set KEYCLOAK_CLIENT_SECRET=Qm153qv1Hh73qNlAULedlQS6pdFCGxWJ
set INCIDENT_API_URL=http://localhost:8080/api

:: --- 3. EXECUTION VIA MAVEN ---
echo [ETAPE 1/2] Nettoyage et Compilation...
call mvn clean compile

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERREUR] La compilation a echoue !
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo [ETAPE 2/2] Lancement de l'application...
echo.

call mvn exec:java -Dexec.mainClass="fr.cpe.sdmis.sim.App"

pause