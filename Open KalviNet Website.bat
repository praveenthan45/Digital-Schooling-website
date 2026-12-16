@echo off
title KalviNet Academy - Website Launcher
cd /d "%~dp0"

netstat -ano | findstr ":4455 " | findstr "LISTENING" >nul
if errorlevel 1 (
    echo Starting KalviNet Academy local server on port 4455...
    start "KalviNet Dev Server" /min cmd /c "cd /d ""%~dp0"" && npm run dev -- --port 4455"
    timeout /t 3 /nobreak >nul
)

echo Opening http://localhost:4455/ in your default browser...
start "" "http://localhost:4455/"
