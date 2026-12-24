@echo off
setlocal
chcp 65001 >nul

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js was not found in PATH.
  echo Install Node.js from https://nodejs.org/ then run this script again.
  exit /b 1
)

node "%~dp0git-account.mjs" %*
exit /b %errorlevel%
