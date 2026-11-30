@echo off
rem Sang exhibition: opens the site in Chrome kiosk (full screen). Quit with Alt+F4.
start "" chrome --kiosk --no-first-run --user-data-dir="%LOCALAPPDATA%\sang-kiosk" https://taegyu831.github.io/Sang/
