# Decisões do projeto

## Modos de entrada

O jogo usa os modos `pc` e `touch`. No modo automático, a detecção inicial combina
`(pointer: coarse)`, `(pointer: fine)` e `navigator.maxTouchPoints`. O último
comando de jogo por teclado, toque ou mouse determina o modo ativo. A preferência
manual em Status pode fixar qualquer modo e é salva em `localStorage`.

- PC usa WASD ou setas para mover, Shift para correr, Espaço para pular,
  F ou clique esquerdo para atacar, C ou clique direito para o especial,
  Q/R para poções, E para falar e Tab para o status.
- O clique no cenário solicita Pointer Lock. O movimento do mouse gira a câmera
  e a roda ajusta a distância entre 5 e 12. Esc e a abertura de diálogos ou
  status liberam o cursor. Se o bloqueio estiver indisponível, arrastar gira
  a câmera e um clique curto executa a ação.
- Toque usa joystick, botões de ação e interação contextual. A inclinação acima
  de 85% faz o personagem correr. Arrastar o cenário gira a câmera.
- Classes no `body` controlam a visibilidade dos comandos. As dicas de PC
  desaparecem após oito segundos e reaparecem ao abrir o status.

## HUD e mochila em pergaminho

Estilo aprovado pelo Renan em 28/12/2026. O HUD e o menu usam pergaminho creme,
madeira facetada, folhas verdes e selo de cera em CSS, acompanhando a direção
visual da natureza Quaternius. Os controles mantêm os modos de entrada existentes.

A mochila pausa a simulação enquanto estiver aberta. Poções compartilham as
quantidades existentes do jogo. Equipamentos registram seus bônus no status
exibido nesta etapa, sem alterar o combate. Crítico é um valor informativo por
classe. Cristal e Chave ficam reservados para uso futuro.

## Densidade, escala e impactos

Distribuição aprovada em 28/12/2026. A vila permanece segura. Os grupos
evitam a estrada e os colisores existentes.

| Trecho | Slimes | Goblins | Demônios |
| --- | ---: | ---: | ---: |
| Início da trilha | 9 | 0 | 0 |
| Meio da floresta | 0 | 8 | 0 |
| Final e boca da caverna | 0 | 0 | 4 |
| Cinco ramos laterais | 3 | 6 | 6 |
| Caminho da caverna | 0 | 2 | 2 |
| Total comum | 12 | 16 | 12 |

O Troll fica sozinho na arena. Inimigos comuns reaparecem após 60 segundos,
quando o jogador estiver a mais de 35 unidades do ponto de origem. A IA dorme
além de 45 unidades e retorna à origem após se afastar mais de 22 unidades,
sem recuperar HP. O Troll não reaparece.

O nível deriva do jogador com ajustes de -1 para Slime, 0 para Goblin, +1
para Demônio e máximo entre 10 e jogador +2 para Troll. Para cada atributo,
o valor é arredondado de `base × (1 + n × crescimento)`. O crescimento é
0,12 para HP, 0,075 para ataque e 0,08 para defesa, XP e ouro. O valor de
`n` é o nível menos 1 nos comuns e menos 10 no Troll. Ao subir de nível,
todos os vivos mantêm a proporção de HP, com arredondamento para inteiro.

Os efeitos usam o tipo de arma do equipamento inicial. O corte aparece à
frente do personagem e o impacto no peito do alvo. O cajado lança um orbe
com partículas e runas no impacto. O arco mostra a flecha e sua fixação
breve no alvo. O especial amplia o impacto. Partículas e anéis usam pools
limitados, sem traços ligando os personagens.

## Fim das classes e equipamentos

Decisão do Renan em 28/12/2026. A jornada começa com o mesmo personagem,
Espada de Madeira equipada e 200g. As peças são grupos separados sobre o
corpo procedural preto. O acabamento dos modelos de equipamento fica para
o Antigravity.

| Slot | Item | Preço |
| --- | --- | ---: |
| Arma | Espada de Madeira | 60g |
| Arma | Espada Tech, Cajado Tech, Arco Tech | 180g cada |
| Apoio | Escudo Tech, Grimório Tech, Mochila-aljava | 120g cada |
| Vestimenta | Armadura Tech, Capa Tech, Jaqueta Tech | 220g cada |

A venda retorna 50% do preço. A Mercadora abre a loja e o Mestre redistribui
os pontos por 50g. Equipamentos podem ser trocados fora do alcance de
agressão dos inimigos. O Escudo substitui o especial por 1,2 s de guarda
com redução de 60% do dano. O Grimório acrescenta 20 MP e 0,25 ao
multiplicador do especial. A Mochila-aljava acrescenta 18% à velocidade
de ataque e 6 pontos percentuais de crítico. Armadura dá 25 HP e 3 de
defesa, Capa dá 5 de magia e 15 MP, Jaqueta dá 3 de agilidade e 2 de crítico.

Cada atributo começa em 5. Há 3 pontos disponíveis por nível, incluindo o
nível 1. HP = 80 + 8 × Vitalidade + 2 × Força. MP = 30 + 7 × Magia.
Defesa = arredondar(2 + 1,2 × Vitalidade). Ataque físico = 5 + 3 × Força
ou Destreza para o arco, mais o poder da arma. Magia = 5 + 3 × Magia,
mais o poder do cajado. Crítico = arredondar(3 + 1,3 × Destreza), com
mais 4 pontos percentuais no arco. Velocidade de movimento = 5,8 +
0,12 × Agilidade. Velocidade de ataque = 1 + 0,025 × Destreza,
com intervalo adicional de 0,75 para o arco. Bônus de equipamento
somam-se aos valores derivados.

Exemplos no nível 5, com arma Tech e sem apoio ou vestimenta.

| Distribuição dos 15 pontos | Arma | HP | MP | Ataque usado | Defesa | Crítico |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| +15 Força | Espada | 160 | 65 | 73 | 8 | 10% |
| +15 Magia | Cajado | 130 | 170 | 73 | 8 | 10% |
| +15 Destreza | Arco | 130 | 65 | 72 | 8 | 33% |
| +3 em cada atributo | Espada | 160 | 86 | 37 | 12 | 13% |

O save versão 2 guarda nível, XP, ouro, atributos, itens e progresso das
missões em `localStorage`. Saves antigos de classe reiniciam com aviso.
Novo jogo exige confirmação antes de apagar o save.

## Chegada à Vila da Padaria e Mestre Bento

A primeira chegada acontece junto à fonte, com abertura dos olhos, aproximação
do Mestre Bento e diálogo. Pular libera o jogo e inicia a primeira missão.
A marca de cena vista é persistida desde o início da chegada. Saves anteriores
não repetem a cena. Os 200g apresentados na fala são o saldo inicial existente.

O jogo só permite voltar à vida real ao zerá-lo. Bento orienta a build por
itens e pontos e cobra 50g pela redistribuição. A cadeia pede uma arma comprada
e equipada, três Slimes e um Goblin específico dos ramos. As duas últimas
entregas concedem 80g e 120g. A caverna e o Troll são apresentados como próximo
passo narrativo, sem abrir outra missão.

O diálogo JRPG usa registros de personagem, expressão e texto, com escolhas
que alteram apenas a reação imediata. Nesta fase a moldura mostra uma inicial
quando não há retrato. Arquivos em `docs/assets/retratos/`, como
`mestre-bento-neutro.png` e `ele-surpreso.png`, são carregados automaticamente
quando disponíveis.

## Modelo procedural e itens da vitrine

O personagem procedural aprovado passa a ser o modelo do jogador. A geometria
dos nove itens segue a vitrine aprovada, conforme a escolha do Renan. Os suportes
de exposição foram removidos. A espada inicial reaproveita a forma da vitrine
com acabamento de madeira.

Os pontos de encaixe são `socket_hand_r`, `socket_hand_l`, `socket_back`,
`socket_chest` e `socket_head`. O arco fica à esquerda. As peças das mangas
e ombreiras acompanham os braços. A capa recebe uma oscilação leve durante
a movimentação. A troca de equipamento atualiza a aparência imediatamente.

O modelo usa articulações procedurais para repouso, caminhada, corrida e salto.
As animações específicas de ataque por arma continuam pendentes. O gesto
genérico existente foi mantido, assim como o momento de aplicação do dano.

## Rig ampliado e animações por arma

Em 29/12/2026 o rig procedural do jogador foi ampliado em `index.html`, mantendo
o visual aprovado (base preto, sem óculos, ~1,78 m) e os mesmos nomes de encaixe
(`socket_hand_r`, `socket_hand_l`, `socket_back`, `socket_chest`, `socket_head`).
As novas juntas incluem: coluna em 3 segmentos (`waist`, `torso`, `chest`) +
`neck` e `head`; `clavicle`, `shoulder`, `elbow`, `wrist`, `hand` e dedos
agrupados em 2 falanges (`fingers`, `fingerTip`) para fechar o punho no cabo;
`hip`, `knee`, `ankle` e `foot` em cada perna; e capa segmentada em 3 faixas
articuladas com balanço atrasado (*follow-through*).

As animações visuais foram refinadas usando a tela de teste "Personagem Novo 3D"
(`personagem-novo-3d.html`, mantida fora do repositório) como referência de
gestos, tempos relativos e poses:

- **Espada Tech / Espada de Madeira:** guarda alta, passo curto à frente, corte
  diagonal com torção de coluna e rastro contínuo da lâmina (mais discreto na de
  madeira). Especial faz giro curto em área (≤ 1 volta) com a capa acompanhando.
- **Cajado Tech:** pés firmes e torção sutil de tronco (sem girar o personagem
  inteiro), cristal carregando brilho, orbe saindo da ponta do cajado e grimório
  flutuando/abrindo ao lado quando equipado. Especial ergue o cajado e cria pilar
  de luz vertical na área do alvo.
- **Arco Tech:** arco vertical na mão esquerda, mão direita puxa a corda até o
  rosto com cotovelo alto, mira breve e solta com vibração amortecida da corda e
  flecha saindo da ponta. Especial executa rajada rápida de 3 flechas com 2
  flechas extras puramente visuais (sem dano extra).
- **Apoio e locomoção:** escudo ergue e firma no corte e na guarda ativa; andar e
  correr usam contra-balanço de braços, torção de coluna e tornozelos; pulo, queda
  e pouso têm flexão amortecida de joelhos; repouso tem respiração e micro-movimento.

Dano, recarga, alcance, custo de MP, loja, mapa, controles e save permaneceram
intactos; o acerto de gameplay continua no mesmo instante de `pendingAttack.timer`
(`0.16s` cajado, `0.12s` espada/arco/desarmado).

### Posições de repouso aprovadas (29/12/2026)

Valores locais exatos de repouso aplicados em cada encaixe (parado, andando e
retorno do ataque); na mira/conjuração a arma endireita e retorna a estes valores:

- **Espada (mão direita / `armR.socket`):** pos `(-0.040, 0.040, 0.030)` · rot `(0.550, -1.937, -0.698)` rad (`31.5°, -111.0°, -40.0°`). A Espada de Madeira compartilha os mesmos valores.
- **Cajado (mão direita / `armR.socket`):** pos `(0.030, -0.200, -0.300)` · rot `(0.471, -1.798, -0.419)` rad (`27.0°, -103.0°, -24.0°`).
- **Arco Tech (mão direita / `armR.socket`):** pos `(-0.010, 0.350, 0.230)` · rot `(1.902, 1.588, 2.653)` rad (`109.0°, 91.0°, 152.0°`).
- **Grimório (aberto, flutuando ao lado esquerdo, preso ao tronco):** pos `(-0.560, 0.400, 0.140)` · rot `(-0.320, 0.280, 0.060)` rad (`-18.3°, 16.0°, 3.4°`), com balanço leve de levitação por cima.
- **Escudo (mão esquerda / `armL.socket`):** pos `(-0.030, 0.040, 0.210)` · rot `(1.501, -1.449, 0.646)` rad (`86.0°, -83.0°, 37.0°`).
- **Aljava (costas / `socket_back`):** pos `(0.100, 0.020, -0.050)` · rot `(-0.080, 0.000, 0.420)` rad (`-4.6°, 0.0°, 24.1°`).

## HUD da Loja da Vila

A loja usa o pergaminho facetado Quaternius aprovado pelo Renan, com rolos,
folhas e selo em CSS. A grade filtra os nove itens da vitrine por slot.
O detalhe compara os atributos com o equipamento atual e o rodapé mostra
os três slots. A espada inicial pode ser selecionada separadamente para venda.

A tela reutiliza o catálogo, os preços, o inventário e o save existentes.
Comprar mantém o item na posse do jogador. Equipar e desequipar respeitam
o bloqueio em combate. A venda exige item desequipado e retorna metade do
preço. A simulação pausa enquanto a loja está aberta.

## Protagonista oficial

O jogador usa `assets/Protagonista.glb` como corpo único. O arquivo tem
6.514.296 bytes, 67 ossos e altura original de 0,999512 m. A escala
1,780870 normaliza a altura para 1,78 m, com a base alinhada a y=0 e frente +Z.
Uma tela de carregamento impede iniciar antes de o modelo estar pronto.

Os clipes `walk.001`, `run.001`, `look_around.001` e `fall.001` dirigem
a locomoção e o repouso. `swim.001` não é usado. O rig procedural invisível
continua fornecendo os gestos existentes de ataque e salto, sem alterar os
instantes de acerto. O movimento de posição do quadril dos clipes é removido
para preservar a física do jogo.

Os sockets são criados nos ossos das mãos, peito, costas e cabeça. Os cabos
foram alinhados às palmas do novo rig. Os offsets locais de repouso resultantes
são espada e madeira (0,0099, -0,0345, -0,0083), cajado
(0,0004, 0,0303, 0,0704), arco (0,0098, -0,0344, -0,0079) e escudo
(-0,0727, -0,0635, -0,0256). O grimório foi movido para o lado esquerdo
anatômico, com posição local (0,560, 0,400, 0,140) e inversão dos ângulos
locais Y e Z. Os dedos flexionam sobre os cabos quando equipados.

## Orçamento de vegetação e qualidade

O visual do vento em camadas foi aprovado pelo Renan em 29/12/2026 no
espaço externo de teste do Jorge. A grama antiga foi substituída por cinco
anéis instanciados em torno do jogador. As células são recicladas quando
ele cruza seus limites. O vento roda no vertex shader em espaço do mundo,
com raiz fixa, onda lenta e ondulação fina por posição.

| Modo | Teto de pixels | Razão máxima | Perto | Perto-médio | Médio | Longe | Fundo | Total |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Leve | 2.100.000 | 1,5 | 1.800 | 1.600 | 1.400 | 1.100 | 900 | 6.800 |
| Equilibrado | 2.100.000 | 1,65 | 3.600 | 3.200 | 3.000 | 2.600 | 2.200 | 14.600 |
| Nítido | 2.100.000 | 1,75 | 5.200 | 4.800 | 4.600 | 4.200 | 3.650 | 22.450 |

O teto de pixels é conservador nos três modos. A qualidade muda apenas por
escolha explícita. A grama não projeta sombras em tempo real. As marcas de
perigo permanecem livres de grama durante a sinalização.

O Renan mede no Galaxy A15 com `?perf=1`. O painel mostra canvas, modo,
contagens e FPS. O botão Medir 60 s registra FPS médio, pior intervalo entre
quadros e p95. Copiar resultado permite compartilhar os números. A medição
no A15 ainda está pendente e será feita pelo Renan. Se a média ficar abaixo
de 30 FPS, o próximo ajuste reduz primeiro as instâncias distantes e depois
o teto de pixels, com nova medição a cada passo.
