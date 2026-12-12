@echo off
cd /d "%~dp0"
if exist "node.exe" (
  "node.exe" server.mjs --open --lan
) else (
  node server.mjs --open --lan
)
pause
