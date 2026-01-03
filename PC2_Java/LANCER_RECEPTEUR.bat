@echo off
echo ========================================
echo   PC #2 - Recepteur GPS
echo ========================================
echo.
cd /d "%~dp0"
mvn exec:java "-Dexec.mainClass=com.microbit.Recepteur"
pause
