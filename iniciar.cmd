@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  No se encuentra Node.js. Instala Node 20 o superior y vuelve a ejecutar este archivo.
  echo.
  pause
  exit /b 1
)
rem Si ya hay un servidor escuchando en el puerto 3000, solo abrimos el navegador.
powershell -NoProfile -Command "if (Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }"
if not errorlevel 1 (
  start "" "http://localhost:3000/host"
  exit /b 0
)
start "LA PREVIA - servidor" /min cmd /k "node server.js"
timeout /t 2 /nobreak >nul
start "" "http://localhost:3000/host"
