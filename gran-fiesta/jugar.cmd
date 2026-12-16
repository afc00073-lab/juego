@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Instala Node.js 20 o superior & pause & exit /b 1)
for /f %%k in ('node -e "console.log(require('crypto').randomBytes(9).toString('hex'))"') do set HOST_KEY=%%k
start "GRAN FIESTA - servidor" cmd /k "node server.js"
timeout /t 2 /nobreak >nul
if exist "C:\Program Files\Tailscale\tailscale.exe" "C:\Program Files\Tailscale\tailscale.exe" funnel --bg 3001
start "" "http://localhost:3001/?host=%HOST_KEY%"
echo.
echo Para los moviles: abre la URL https://...ts.net que aparece arriba (sin ?host).
pause
