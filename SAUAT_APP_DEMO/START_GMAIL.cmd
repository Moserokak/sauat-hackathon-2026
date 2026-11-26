@echo off
setlocal
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-with-gmail.ps1"
if errorlevel 1 pause
