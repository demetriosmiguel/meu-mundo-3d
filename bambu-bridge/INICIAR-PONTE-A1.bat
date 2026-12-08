@echo off
title 3DEMIX - Ponte Bambu Lab A1 Combo
chcp 65001 >nul
cd /d "%~dp0"

echo ========================================================
echo      3DEMIX - Ponte Local para Bambu Lab A1 Combo
echo ========================================================
echo.

where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERRO] Node.js nao encontrado neste Windows!
    echo Baixe e instale a versao LTS em: https://nodejs.org
    echo Depois execute este arquivo novamente.
    echo.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo Instalando dependencias pela primeira vez...
    call npm install --no-audit --no-fund
    if %errorlevel% neq 0 (
        echo [ERRO] Falha ao instalar dependencias. Verifique sua internet.
        pause
        exit /b 1
    )
    echo.
)

echo Iniciando conexao com a Bambu Lab A1...
echo (Pode deixar esta janela minimizada enquanto usa o painel!)
echo.
node bridge.mjs
echo.
pause
