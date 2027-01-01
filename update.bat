@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is needed to run this. Get it from nodejs.org & pause & exit /b 1)
node update.mjs
echo.
pause
