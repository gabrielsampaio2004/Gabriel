# 💰 Magnata Idle

Um jogo idle (clicker) de finanças: clique para ganhar dinheiro, compre empresas que
geram renda passiva, invista na bolsa de valores e funde uma Holding para multiplicar
seus ganhos para sempre.

## Como jogar

Abra o arquivo `index.html` diretamente no navegador (não precisa de servidor nem de
instalação — é só HTML, CSS e JavaScript puros).

### Mecânicas

- **Trabalhar**: clique no botão central para ganhar dinheiro na hora.
- **Empresas**: compre negócios (barraca de limonada, lava-rápido, restaurante,
  startup, fábrica, banco, petrolífera, corporação multinacional...) que geram renda
  passiva por segundo. O custo de cada empresa sobe a cada compra.
- **Bolsa de Valores**: desbloqueada por uma melhoria. Compre e venda ações de 5
  empresas fictícias cujo preço flutua a cada segundo (alta/baixa aleatória com
  tendência própria).
- **Melhorias**: aumentam o valor do clique, multiplicam a renda das empresas,
  adicionam clique automático e rendimento de dividendos sobre sua carteira de ações.
- **Fundir Holding (prestígio)**: ao acumular dinheiro suficiente, você pode reiniciar
  o progresso em troca de um multiplicador permanente de renda — um jeito de crescer
  ainda mais rápido na próxima rodada.
- **Progresso salvo automaticamente** no `localStorage` do navegador (autosave a cada
  10s), incluindo cálculo de ganhos enquanto você estava offline (até 8h).

## Arquivos

- `index.html` — estrutura da página
- `style.css` — visual (tema escuro)
- `game.js` — toda a lógica do jogo
