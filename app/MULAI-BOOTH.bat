@echo off
rem Menjalankan server lokal lalu membuka Chrome layar penuh (kiosk). Tutup dengan Alt+F4.
cd /d "%~dp0"
where node >nul 2>nul && (start "bb-server" /min node serve.js) || (start "bb-server" /min python -m http.server 8765 --bind 127.0.0.1)
timeout /t 2 >nul
set CH="C:\Program Files\Google\Chrome\Application\chrome.exe"
if not exist %CH% set CH="C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
if not exist %CH% set CH="C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
start "" %CH% --kiosk --autoplay-policy=no-user-gesture-required --disable-pinch --overscroll-history-navigation=0 http://localhost:8765/
