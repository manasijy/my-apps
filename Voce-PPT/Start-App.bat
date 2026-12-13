@echo off
setlocal
cd /d "%~dp0"

if not exist "dist\index.html" (
  echo [!] dist\index.html was not found.
  echo     Build the app first:  npm install ^&^& npm run build
  pause
  exit /b 1
)

where node >nul 2>nul
if errorlevel 1 (
  echo [!] Node.js was not found on PATH.
  echo     Install Node.js, or host the dist folder on any static web server.
  pause
  exit /b 1
)

echo Starting the local server on http://localhost:4173 ...
start "CP Launcher Server" /min cmd /c "node serve-dist.mjs"
timeout /t 2 /nobreak >nul
start "" "http://localhost:4173"
echo.
echo The launcher should now be open in your browser.
echo The server keeps running in the minimized "CP Launcher Server" window.
echo Close that window to stop the server.
timeout /t 3 /nobreak >nul
endlocal
