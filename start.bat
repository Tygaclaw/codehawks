@echo off
title CodeHawks
cd /d "%~dp0"

rem Start CodeHawks. Double-click this file.
rem It uses Node.js if you have it, then Python, and if neither
rem is installed it opens index.html directly.

where node >nul 2>nul
if %errorlevel%==0 (
  node tools\serve.js --open
  goto :eof
)

where py >nul 2>nul
if %errorlevel%==0 (
  start "" cmd /c "timeout /t 2 >nul & start http://127.0.0.1:1212/"
  echo CodeHawks is running at http://127.0.0.1:1212/  (close this window to stop)
  py -m http.server 1212 --bind 127.0.0.1
  goto :eof
)

echo Node.js and Python were not found, so CodeHawks will open as a file.
echo (That works in Chrome and Edge. Installing Node.js from nodejs.org is recommended.)
start "" "%~dp0index.html"
pause
