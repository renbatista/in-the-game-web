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
