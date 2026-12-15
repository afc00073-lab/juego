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

rem Arranca el servidor si no hay ya uno escuchando en el puerto 3000.
powershell -NoProfile -Command "if (Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }"
if errorlevel 1 (
  start "LA PREVIA - servidor" /min cmd /k "node server.js"
  timeout /t 2 /nobreak >nul
)

rem Expone el juego por Tailscale Funnel y abre /host en la URL publica (HTTPS, necesario para la camara del movil).
powershell -NoProfile -Command "$ts = 'C:\Program Files\Tailscale\tailscale.exe'; if (-not (Test-Path $ts)) { Write-Host 'Aviso: Tailscale no esta instalado; abriendo http://localhost:3000/host'; Start-Process 'http://localhost:3000/host'; exit 0 }; & $ts funnel --bg 3000 | Out-Null; $out = (& $ts funnel status 2>$null | Out-String); if ($out -match 'https://[A-Za-z0-9.-]+\.ts\.net') { $url = $Matches[0] + '/host'; Write-Host ('URL publica: ' + $url); Start-Process $url } else { Write-Host 'No se pudo leer la URL de Tailscale Funnel; abriendo http://localhost:3000/host'; Start-Process 'http://localhost:3000/host' }"
endlocal
