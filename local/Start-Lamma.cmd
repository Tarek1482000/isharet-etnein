@echo off
cd /d "%~dp0"
if exist "node.exe" (
  "node.exe" server.mjs --open
) else (
  node server.mjs --open
)
pause
