@echo off
setlocal
cd /d "%~dp0"
title Tensile Analysis App

set "NODE_EXE="
where node >nul 2>nul && set "NODE_EXE=node"
if not defined NODE_EXE if exist "%ProgramFiles%\nodejs\node.exe" set "NODE_EXE=%ProgramFiles%\nodejs\node.exe"
if not defined NODE_EXE if exist "%ProgramFiles(x86)%\nodejs\node.exe" set "NODE_EXE=%ProgramFiles(x86)%\nodejs\node.exe"
if not defined NODE_EXE (
  echo ERROR: Node.js was not found on PATH.
  echo Install Node.js from https://nodejs.org/ and run this file again.
  pause
  exit /b 1
)

if not exist "dist\index.html" (
  echo Building the application first. Please wait...
  if not exist "node_modules" call npm install
  if errorlevel 1 goto :failed
  call npm run build
  if errorlevel 1 goto :failed
)

echo Starting the local server at http://localhost:4173/
echo Opening the app in your default browser...
start "" http://localhost:4173/
"%NODE_EXE%" serve-dist.mjs
if errorlevel 1 (
  echo.
  echo The server stopped or could not start. Check the message above.
  pause
)
exit /b 0

:failed
echo.
echo Build failed. See the messages above.
pause
exit /b 1
