@echo off
echo ========================================
echo   PC #1 - Test GPS Incendie Lyon
echo ========================================
echo.
cd /d "%~dp0"
mvn exec:java "-Dexec.mainClass=com.microbit.TestGPSIncendie"
pause
