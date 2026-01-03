@echo off
echo ========================================
echo   Compilation COMPLETE des micro:bits
echo ========================================
echo.

cd /d "%~dp0"

echo Compilation micro:bit #1 - Gateway...
call COMPILER_GATEWAY.bat

echo.
echo.
echo Compilation micro:bit #2 - Receiver...
call COMPILER_RECEIVER.bat

echo.
echo ========================================
echo   COMPILATION TERMINEE!
echo.
echo   Fichiers generes:
echo   - microbit-1-gateway/microbit-1-gateway.hex
echo   - microbit-2-receiver/microbit-2-receiver.hex
echo ========================================
echo.

pause
