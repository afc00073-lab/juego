@echo off
title LA PREVIA - tailscale
set "TS=C:\Program Files\Tailscale\tailscale.exe"
if not exist "%TS%" (
  echo Tailscale no esta instalado.
  pause
  exit /b 1
)
"%TS%" funnel --bg 3000
"%TS%" funnel status
powershell -NoProfile -Command "$out = (& $env:TS funnel status | Out-String); if ($out -match 'https://[A-Za-z0-9.-]+\.ts\.net') { Start-Process ($Matches[0] + '/host') }"
pause
