@echo off
echo ========================================
echo   Compilation micro:bit #1 - Gateway
echo ========================================
echo.

cd /d "%~dp0microbit-1-gateway"

echo Etape 1/4: Construction de l'image Docker...
docker build -t microbit-gateway .

if %ERRORLEVEL% NEQ 0 (
    echo ERREUR: La compilation a echoue!
    pause
    exit /b 1
)

echo.
echo Etape 2/4: Creation du conteneur temporaire...
docker create --name temp-gateway microbit-gateway

echo.
echo Etape 3/4: Extraction du fichier .hex...
docker cp temp-gateway:/build/build/bbc-microbit-classic-gcc/source/microbit-gateway-combined.hex ./microbit-1-gateway.hex

echo.
echo Etape 4/4: Nettoyage...
docker rm temp-gateway

echo.
echo ========================================
echo   SUCCES! Fichier genere:
echo   microbit-1-gateway.hex
echo ========================================
echo.

pause
