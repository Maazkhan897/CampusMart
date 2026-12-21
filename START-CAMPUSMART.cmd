@echo off
cd /d "%~dp0"
powershell -NoProfile -Command "try { $response=Invoke-RestMethod http://localhost:3000/api/health -TimeoutSec 2; if ($response.status -eq 'ok') { exit 0 } } catch {}; exit 1"
if not errorlevel 1 (
  start "" http://localhost:3000
  goto done
)
if not exist node_modules (
  call npm.cmd install
  if errorlevel 1 goto fail
)
if not exist .env.local (
  node -e "const fs=require('fs'),c=require('crypto');fs.writeFileSync('.env.local',fs.readFileSync('.env.example','utf8').replace('replace-with-a-random-32-character-secret',c.randomBytes(32).toString('hex')).replace('replace-with-a-different-random-secret',c.randomBytes(32).toString('hex')))"
)
powershell -NoProfile -Command "if (-not (Test-NetConnection localhost -Port 15432 -InformationLevel Quiet -WarningAction SilentlyContinue)) { Start-Process node -ArgumentList 'scripts/db.mjs' -WorkingDirectory (Get-Location).Path -WindowStyle Hidden; for ($i=0; $i -lt 30; $i++) { if (Test-NetConnection localhost -Port 15432 -InformationLevel Quiet -WarningAction SilentlyContinue) { exit 0 }; Start-Sleep -Seconds 1 }; exit 1 }"
if errorlevel 1 goto fail
call npm.cmd run db:seed
if errorlevel 1 goto fail
echo Open http://localhost:3000 in your browser.
call npm.cmd run dev
goto done
:fail
echo Setup failed. See the message above.
pause
:done
