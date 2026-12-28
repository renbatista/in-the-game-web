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
