# Guia de Estilo & Roadmap Visual — In The Game

> **Status:** rascunho inicial para alinhar **Jorge**, **Antigravity** e **Codex**. Ajustes de paleta e clima podem ser refinados no planejamento com o Jorge antes de cada entrega.

## 1. Visão geral
- **Estilo:** fantasia anime estilizada (*cel-shading* suave, contornos limpos, leitura forte em tela pequena/mobile).
- **Objetivo do mês:** transformar o protótipo em um mundo coeso — com **texturas próprias** para chão, água, casas e personagens — e substituir a sensação de "mapa solto no vazio" por **horizonte atmosférico + cenas de abertura vivas**.

## 2. Clima e iluminação (proposta inicial)
- **Direção sugerida:** **Fim de tarde dourado (golden hour)** na vila/vale, contrastando com a atmosfera fria da **dungeon de gelo** e a noite iluminada por lua no **Covil do Troll**.
- **Base já existente em `index.html`:**
  - `skyDome` com shader de 3 cores (`topColor`, `midColor`, `bottomColor`).
  - `sunLight`: `DirectionalLight(0xfff5e4, 1.45)` com sombras `1024×1024`.
  - `rimLight`: `DirectionalLight(0xa5e8ff, 0.52)` para destacar silhuetas.
  - `ambientLight`: `HemisphereLight(0xbde4ff, 0x5c6b54, 0.85)`.
- **Ajustes planejados para o golden hour:**
  - Aquecer levemente o sol e o horizonte (`bottomColor`), mantendo sombras azuladas/frias para evitar visual lavado.
  - Adicionar **neblina atmosférica (`FogExp2`)** harmonizada com `bottomColor` do céu em cada área.

## 3. Texturas próprias (estilo coeso)
Prioridade para texturas **pintadas/estilizadas** que dialogam com o `MeshToonMaterial` (4 faixas de luz) e pesam pouco no mobile.

| Elemento | Situação atual | Meta de estilo |
| :--- | :--- | :--- |
| **Chão** | Geometria/cores base | Textura estilizada com variação por área (grama da vila, trilha de terra batida, pedra do corredor, neve/gelo da dungeon), sem repetição óbvia. |
| **Água** | `createAnimeWaterTexture()` (Canvas) | Shader leve com movimento contínuo, ondulação sutil, gradiente de profundidade e espuma estilizada nas bordas/ponte. |
| **Casas & Props** | GLBs em `assets/env/` | Texturas coesas de madeira, reboco claro, telhado quente e pedra com o mesmo tratamento de luz/outline do resto da cena. |
| **Personagens** | GLBs anime + rim/outline | Garantir mesma faixa de contraste, sombra e temperatura de luz nos heróis e inimigos para não parecerem "colados" no mapa. |

## 4. Fim do "mapa solto no vazio"
Em ordem de impacto x custo:
1. **Neblina atmosférica por área:** fundir as bordas do mapa no horizonte do `skyDome`.
2. **Anel de horizonte (horizon ring):** silhuetas low-poly de montanhas, colinas e pinheiros distantes ao redor da vila/vale.
3. **Nuvens e partículas sutis:** evoluir as 10 nuvens atuais e adicionar poeira dourada/pétalas (vila) e flocos lentos (dungeon de gelo).
4. **Bordas naturais:** encostas, penhascos ou água contínua onde o jogador não alcança, eliminando cortes retos no chão.

## 5. Cenas de abertura do jogo
1. **Tela de título viva:** abrir direto na vila em movimento (água correndo, moinho girando, nuvens passando, herói em idle), sem tela preta nem fundo estático.
2. **Sequência curta de câmera (intro):** 1–2 travessias suaves:
   - Plano 1: visão ampla da vila ao entardecer.
   - Plano 2: passagem pela ponte/vale apontando para a entrada da dungeon de gelo.
   - Botão/toque para **pular** imediatamente.
3. **Transição fluida para o jogo:** interpolação direta da câmera da intro para a câmera de gameplay ao clicar em **Jogar / Escolher classe**.

## 6. Backlog sugerido para planejar com o Jorge
- [ ] Confirmar clima visual final (golden hour vs. manhã clara vs. fantasia vibrante).
- [ ] Tarefa 1: Modularização mínima de `index.html` (extrair céu/clima, água, horizonte e intro para `js/`).
- [ ] Tarefa 2: `FogExp2` + ajuste de paleta do `skyDome` + anel de horizonte (fim do vazio).
- [ ] Tarefa 3: Texturas estilizadas do chão (grama, trilha, pedra, neve).
- [ ] Tarefa 4: Evoluir shader da água com movimento e espuma nas bordas.
- [ ] Tarefa 5: Padronizar texturas/materiais de casas e props (`assets/env/`).
- [ ] Tarefa 6: Cena de abertura (tela de título viva + câmera cinematográfica + pular + transição).
- [ ] Tarefa 7: Passagem de QA visual e performance mobile.
