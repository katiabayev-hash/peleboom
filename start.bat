@echo off
rem Starts the Pelaboom game on this computer: http://localhost:8090
cd /d "%~dp0"
start "" http://localhost:8090
python -m http.server 8090
