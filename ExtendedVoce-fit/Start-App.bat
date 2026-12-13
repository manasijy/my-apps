@echo off
setlocal
cd /d "%~dp0"
set "PORT=4173"

where node >nul 2>nul
if %errorlevel%==0 (
    if not exist "dist\index.html" (
        echo Building the app for the first time...
        call npm install
        if errorlevel 1 goto :error
        call npm run build
        if errorlevel 1 goto :error
    )
    echo Opening http://127.0.0.1:%PORT%/ ...
    start "" "http://127.0.0.1:%PORT%/"
    node serve-dist.mjs %PORT%
    goto :eof
)

where python >nul 2>nul
if %errorlevel%==0 (
    if not exist "dist\index.html" (
        echo dist\index.html not found. Build it first with: npm install ^&^& npm run build
        pause
        goto :eof
    )
    echo Node.js not found - falling back to Python's static server.
    echo Opening http://127.0.0.1:%PORT%/ ...
    start "" "http://127.0.0.1:%PORT%/"
    python -m http.server %PORT% --directory dist
    goto :eof
)

echo.
echo Neither Node.js nor Python was found on this system.
echo Install Node.js from https://nodejs.org/ and double-click this file again.
echo.
pause
goto :eof

:error
echo.
echo Build failed. Review the messages above.
pause
