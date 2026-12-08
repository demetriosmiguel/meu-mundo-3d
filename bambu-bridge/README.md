# 3DEMIX — Ponte Local Bambu Lab A1 Combo (Windows)

Este utilitário leve conecta a sua **Bambu Lab A1 / A1 Combo** (no Wi-Fi da sua casa) ao **Painel 3DEMIX** (`https://meumundo3dpainel.web.app`).

- **No PC:** o painel lê a impressora em tempo real (`http://127.0.0.1:3847/status`).
- **No celular (mesmo fora de casa):** enquanto o painel estiver aberto no PC, ele espelha o status ao vivo para a sua conta no Firebase, permitindo acompanhar progresso, camadas, temperaturas e os 4 carretéis do AMS Lite de qualquer lugar.
- **Horímetro automático:** cada impressão concluída soma automaticamente o tempo real no horímetro de manutenção da A1.

## Onde encontrar os 3 dados na tela da Bambu Lab A1
1. **IP da impressora:** `Configurações` → `Rede (WLAN)` → anote o **Endereço IP** (ex.: `192.168.1.50`).
2. **Número de Série (SN):** `Configurações` → `Dispositivo` → anote o **SN**.
3. **Código de Acesso (Access Code):** `Configurações` → `Modo LAN` → anote o código de **8 caracteres** *(não precisa desligar a nuvem da Bambu se não quiser; apenas anote o código)*.

## Como usar no Windows (2 cliques)
1. Tenha o **Node.js (LTS)** instalado (https://nodejs.org).
2. Dê **2 cliques** em **`INICIAR-PONTE-A1.bat`**.
3. Na primeira vez, ele instala o pacote `mqtt` e pede **IP**, **Serial** e **Código de Acesso**, salvando em `config.json` (apenas no seu PC).
4. Abra **`https://meumundo3dpainel.web.app`** — o card **Bambu Lab A1 Combo** acende automaticamente **AO VIVO**!

> **Dica:** Para testar o card no painel antes mesmo de conectar a A1, rode `npm run demo` dentro desta pasta.
