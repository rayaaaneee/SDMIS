@echo off
echo ========================================
echo   PC #1 - Test Simple
echo ========================================
echo.
cd /d "%~dp0"
mvn exec:java "-Dexec.mainClass=com.microbit.TestSimple"
pause
