@echo off
echo ========================================
echo   Compilation micro:bit #2 - Receiver
echo ========================================
echo.

cd /d "%~dp0microbit-2-receiver"

echo Etape 1/4: Construction de l'image Docker...
docker build -t microbit-receiver .

if %ERRORLEVEL% NEQ 0 (
    echo ERREUR: La compilation a echoue!
    pause
    exit /b 1
)

echo.
echo Etape 2/4: Creation du conteneur temporaire...
docker create --name temp-receiver microbit-receiver

echo.
echo Etape 3/4: Extraction du fichier .hex...
docker cp temp-receiver:/build/build/bbc-microbit-classic-gcc/source/microbit-receiver-combined.hex ./microbit-2-receiver.hex

echo.
echo Etape 4/4: Nettoyage...
docker rm temp-receiver

echo.
echo ========================================
echo   SUCCES! Fichier genere:
echo   microbit-2-receiver.hex
echo ========================================
echo.

pause
