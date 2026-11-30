@echo off
chcp 65001 >nul
title PK CREATIVE HUB v4.0 — Unified Studio Server
echo ========================================================
echo   🚀 กำลังเปิดระบบ PK CREATIVE HUB v4.0 (Port 3000)...
echo   💻 คอมพิวเตอร์: http://localhost:3000
echo   📱 มือถือ (Wi-Fi เดียวกัน): http://192.168.1.83:3000
echo ========================================================
cd /d "C:\Users\Marketing\.gemini\antigravity\scratch\pk-marketing-ai-os"
start "" "http://localhost:3000"
npm run start
pause
