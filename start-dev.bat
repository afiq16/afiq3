@echo off
title AFIQ - Ultra-Premium 3D Portfolio
cd /d "%~dp0"
set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
echo ====================================================
echo  Launching AFIQ 3D Developer Portfolio
echo  Powered by React 19, Three.js, TypeScript & Tailwind CSS
echo ====================================================
echo.
npm run dev
pause
