# Progressão até o nível 20

Referência anterior em `97d763e`. Execute `node --test tests/balance.test.mjs` para reproduzir a simulação.

## Ritmo

São quatro abates efetivos por minuto, sem tempo de viagem, morte ou compras, com sobra de XP entre níveis. Cada abate comum é do nível do jogador. Antes, o Goblin seguia o jogador e as missões só davam ouro. A mediana determinística até o nível 6 era 3min30s nessa hipótese. Renan observou 5 minutos em uma partida.

Agora cada uma das três missões dá 20% do custo do nível da entrega, arredondado ao inteiro. Os cinco cenários têm pesos iguais e entregas nos níveis (1,1,1), (1,1,2), (1,2,3), (2,3,4) e (3,4,5). A mediana é dos cenários simulados. Não há amostra de partidas reais após a mudança.

| Chegada | Mediana com missões | Só combate |
|---|---:|---:|
| 6 | 64min15s | 70min |
| 10 | 3h54min15s | 4h |
| 20 | 24h54min15s | 25h |

Abates por nível sem missões, em ordem da esquerda para a direita, com o mesmo crédito de sobra. O limite anterior era 10.

| Níveis de partida | Antes | Agora |
|---|---|---|
| 1–5 | 2, 2, 2, 4, 4 | 24, 40, 56, 72, 88 |
| 6–9 | 4, 5, 5, 6 | 120, 150, 185, 225 |
| 10–14 | — | 276, 315, 365, 415, 465 |
| 15–19 | — | 520, 575, 635, 674, 800 |

Total de 6.000 comuns ou 383.648 XP. A diferença usa monstro menos jogador, conforme os exemplos de penalidade e bônus. O XP conserva décimos. O Troll tem base de 10% antes do multiplicador, chegando a 15% se estiver três ou mais níveis acima.

## Zonas e limites da simulação

| Zona de design | Origem no jogo | Teto |
|---|---|---:|
| Vila da Padaria e entorno | overworld, Z ≥ −85, incluindo Slimes após a ponte | 5 |
| Floresta | resto do overworld, chamado Vale do Córrego no HUD | 10 |
| Caverna-labirinto | boss, Caverna de Gelo, Z < 11 | 15 |
| Arena do Troll | boss, Z ≥ 11 | 20 |

O mapa não sustenta comuns do mesmo nível depois do 15. Só há um Troll na arena, sem reaparecimento na sessão. Do 16 ao 20, partindo de zero XP, apenas Goblins de nível 15 exigiriam 4.647 abates (19h22min a quatro por minuto, arredondado). Alternar Goblin e Demônio de nível 15 exigiria 2.324 (9h41min). Há só dois de cada na caverna, com reaparecimento após 60 s condicionado à distância. Manter quatro por minuto ali é incerto. As 25 horas são uma referência de curva.

## Combate e pontos

Slime e Goblin são comuns. O Demônio ocupa o papel de elite. TTK em ataques básicos sem crítico ou especial, com uma arma Tech e um incremento no atributo ofensivo por nível, inclusive o primeiro. Os demais pontos não aumentam o dano. HP ajustado, ataque dos monstros preservado porque não afeta a quantidade de golpes para abatê-los.

| Inimigo | Níveis do jogador | Espada e cajado | Arco |
|---|---|---|---|
| Slime | 1 / 5 | 5 / 4 | 5 / 4 |
| Goblin | 6 / 10 / 11 / 15 | 5 / 5 / 5 / 5 | 5 / 5 / 5 / 5 |
| Demônio | 6 / 10 / 11 / 15 | 18 / 17 / 18 / 17 | 19 / 18 / 19 / 18 |

Com a espada inicial e sem investir, o primeiro Slime exige 7 acertos. Os 200g iniciais permitem comprar a primeira arma Tech após mais 8–12 Slimes. A primeira missão, que exige comprar e equipar uma arma, portanto requer renda adicional.

São três pontos por nível desde o nível 1. Os cinco pontos de base não contam para os custos. O botão de diminuir desfaz apenas a prévia. Bento cobra 50 × nível² em ouro para desfazer investimentos confirmados. Saves antigos acima do orçamento recebem todos os pontos de volta para distribuir gratuitamente.

## Economia

O único catálogo de equipamentos disponível desde o nível 1 foi tratado como tier 1, com teto de revenda de 100g. Renda bruta de 40g/min com quatro Slimes de nível 1, excluindo saldo inicial, gastos e missões. **Todas as nove peças estão abaixo de 45–90 min** (1.800–3.600g). Não houve ajuste extra para atingir essa faixa.

Ataque físico ou mágico vale 40g, defesa 35g e 10 HP ou MP valem 25g. Como equivalências de projeto, 1 velocidade, 1 ponto percentual de crítico ou 5% de cadência valem um ataque cada. Guarda vale ×1,5 e bônus de especial ×2. Eficiência é o valor base dos atributos dividido pelo preço final, antes de valorar o efeito especial.

| Item | Antes (g) | Base × efeito | Agora (g) | Revenda (g) | Eficiência | Minutos |
|---|---:|---:|---:|---:|---:|---:|
| Espada Tech | 180 | 320 × 1 | 320 | 96 | 100% | 8 |
| Cajado Tech | 180 | 320 × 1 | 320 | 96 | 100% | 8 |
| Arco Tech | 180 | 280 × 1 | 280 | 84 | 100% | 7 |
| Escudo Tech | 120 | 140 × 1,5 | 210 | 63 | 66,7% | 5,25 |
| Grimório Tech | 120 | 50 × 2 | 100 | 30 | 50% | 2,5 |
| Mochila-aljava | 120 | 384 × 1 | 384 | 100 | 100% | 9,6 |
| Armadura Tech | 220 | 167,5 × 1 | 168 | 50 | 99,7% | 4,2 |
| Capa Tech | 220 | 237,5 × 1 | 238 | 71 | 99,8% | 5,95 |
| Jaqueta Tech | 220 | 200 × 1 | 200 | 60 | 100% | 5 |

A capa continua sem slot, com eficiência efetiva zero enquanto não puder ser equipada. A espada de madeira inicial fica fora da vitrine e vale 0g por ter bônus zero. Poções são consumíveis sem atributos permanentes, mantidas a 15g cada (0,375 min). Com 130 HP e 65 MP máximos, restauram até 59 HP ou 36 MP, respectivamente 3,93 HP/g e 2,4 MP/g.

## Validação no navegador

Chromium headless em 1280×720, modo Nítido, SwiftShader. Playwright carregou um save de teste e expôs funções do módulo apenas na resposta local em memória para posicionar o jogador junto ao Slime e acionar um ataque normal. O Slime passou de 125 para 105 HP e o jogador de 130 para 122 HP, sem erros de console ou de página. Duas amostras curtas de 12 e 6 intervalos de requestAnimationFrame deram 0,17 e 0,16 FPS pelo relógio real. **A meta de 60 FPS não foi atingida neste ambiente.** Não houve medição em GPU física, sessão completa até o nível 20 nem validação manual de todas as telas.
