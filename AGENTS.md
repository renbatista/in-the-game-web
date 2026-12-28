# AGENTS.md — In The Game (Web Mobile)

Guia operacional compartilhado para manter **Jorge**, **Antigravity** e **Codex** alinhados no mesmo repositório (`e:\InTheGameWeb`), sem conflitos de arquivo e sem desperdiçar cota de execução com planejamento repetido.

## Idioma e código
- Comunicação, comentários, resumos e commits em **português do Brasil (pt-BR)**.
- Identificadores de código, APIs e termos técnicos consagrados em **inglês**.
- JavaScript moderno (**ES6+**, `const`/`let`, arrow functions, módulos nativos, `async/await`).
- Projeto leve em **Three.js `0.170.0` puro** (sem bundler/frameworks pesados por padrão), publicado direto pela raiz no **GitHub Pages** (`python -m http.server 8000` para testar localmente).

## Fluxo de trabalho entre agentes

| Papel | Responsabilidade principal |
| :--- | :--- |
| **Jorge (Planejador)** | Quebrar objetivos em tarefas curtas e claras, revisar prioridades e definir escopo antes de executar. |
| **Antigravity (Execução Visual & Cena)** | Direção de arte, texturas estilizadas, shaders (cel-shading, céu/neblina), cena de abertura/câmera e testes visuais no navegador. Cenários/mapas NÃO são mais dele (ver regra abaixo). |
| **Codex (Execução de Código & Sistemas)** | Refatoração/modularização de `index.html`, sistemas de gameplay, UI/HUD, otimização mobile, correções estruturais e revisão técnica. |

### Regra de cenários (Renan, 28/12/2026)
- **Todos os cenários/mapas são feitos pelo Jorge direto em Three.js puro**, num espaço separado para o Renan andar e analisar antes; só depois de aprovado o mapa substitui o do jogo e se trata dos assets finais. Motivo: economizar a cota do Antigravity.
- Vale **só para mapas/cenários** — personagens continuam no fluxo atual (Tripo/TRELLIS/GLB).
- Em 28/12/2026 o mapa anterior foi apagado por completo (sem aproveitar nada) e substituído pelo mapa novo do Jorge: vila murada com portal, ponte, floresta de ~186u com 5 bifurcações, caverna-labirinto e arena do Troll, tudo procedural instanciado em `index.html`.

## Regras para evitar conflito
1. **Um arquivo por vez:** não editar `index.html` simultaneamente em dois agentes. Antes de iniciar uma tarefa, verificar `git status` e confirmar o último commit.
2. **Commits pequenos e push imediato:** use mensagens descritivas (`feat:`, `fix:`, `style:`, `refactor:`, `docs:`) e **sempre dê `git push origin main`** ao final de cada commit — o **Jorge** acompanha o projeto pelo GitHub e não tem acesso às pastas locais.
3. **Priorizar modularização gradual:** conforme o código crescer, extrair responsabilidades para `js/` (ES modules) para permitir trabalho em paralelo (ex.: `js/shaders/water.js`, `js/world/horizon.js`, `js/camera/intro.js`).
4. **Não commitar lixo temporário** nem alterar `assets/` ou notebooks `.ipynb` sem pedido explícito.
5. **Economia de cota:** executar direto o plano já aprovado com Jorge. Se uma tarefa estiver ambígua, fazer no máximo 1 pergunta objetiva antes de editar.

## Referência técnica do projeto atual
- Entrada principal: `index.html` (atualmente ~3.780 linhas, single-file com `importmap` Three.js `0.170.0`).
- Assets 3D:
  - Heróis (`assets/`): `guerreiro-anime.glb`, `mago-anime.glb`, `arqueiro-anime.glb` (e `mannequin-base.glb` — ver `CREDITOS.md`).
  - Inimigos (`assets/`): `goblin-inimigo.glb`, `demonio-inimigo.glb`, `slime-inimigo.glb`, `troll-chefe.glb`.
  - Cenário (`assets/env/`): `env-arvore`, `env-barraca`, `env-casa`, `env-cristal-gelo`, `env-fonte`, `env-moinho`, `env-pilar-dungeon`, `env-ponte`, `env-portal-caverna`, `env-rocha`.
- Referências de inimigos: `referencias-inimigos/`.
- Pipeline visual atual:
  - `PCFSoftShadowMap`, `SRGBColorSpace`, `ACESFilmicToneMapping` (`exposure: 1.08`), `pixelRatio <= 2`.
  - Sistema anime já implementado em `index.html`: `toonGradient` (4 faixas, `NearestFilter`), `MeshToonMaterial`, rim light por shader e outline invertido com `aSmoothNormal`.
  - Áreas principais: `roomGroup`, `villageGroup`, `farmGroup`, `bossGroup`.

## Documentos vivos
- Direção visual, paleta, texturas e cenas de abertura: [`docs/guia-de-estilo.md`](docs/guia-de-estilo.md)
- Créditos e licenças de terceiros: [`CREDITOS.md`](CREDITOS.md)

## Critérios mínimos de qualidade (Mobile Web)
- Manter leitura clara de personagens sobre o cenário (alto contraste de valor/saturação).
- Texturas leves (preferência por `CanvasTexture` procedural ou imagens otimizadas `512×512` / `1024×1024` com `RepeatWrapping` bem resolvido).
- Evitar shaders pesados e excesso de draw calls; testar sempre sem erros no console do navegador.
