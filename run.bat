@echo off
cd /d "%~dp0web"
bun install --silent && bun run dev
pause
