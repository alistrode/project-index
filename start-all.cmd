@echo off
cd /d %~dp0
node selfcheck.js
node watch.js
