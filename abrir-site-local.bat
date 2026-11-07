@echo off
rem Abre o site no servidor local (precisa do Node.js instalado). Feche esta janela para parar.
cd /d "%~dp0"
start "" http://localhost:8080
node servidor-local.mjs
