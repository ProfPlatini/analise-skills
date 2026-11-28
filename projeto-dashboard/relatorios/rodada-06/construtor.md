# Relatório do construtor — rodada 06

## Versão examinada

- Commit-base: `1ee952e39abc1e0c6240e970ae91c7ca273463e7`; produto sem commit.
- `site/painel.js` foi atualizado; SHA-256: `2A19CCF60C766E9C8EF4D7B9F8AEDEED2D99BA566D84E66D0DF7B51C4FCBAEAB`.
- SHA-256 sem alterações nesta rodada: `site/index.html` `2F4A4481A214E4105703DAAA404C6225E5812D226333942328622260BCCE565E`; `site/estilos.css` `3234CB5054B72671AD17521DAA510F449B1230999D127EF2AEA4229C55C6FF3C`.
- Após os testes do tester, confirmei que todos os hashes de produto da rodada 04/05/06 permaneceram inalterados. Hash da automação final executada pelo tester: `tests/browser_test.mjs` `1A349986F41618889C7694BCB563762DF08F2BF78254C7312E2C2297B0B250E4`.

## Correção

- Substituí a formatação inteira dos rótulos visíveis por `currency.format`, que exibe valores em reais com centavos, por exemplo `R$ 579,50` e `R$ 587,50`.
- Ampliei a margem reservada à direita do gráfico para acomodar os rótulos completos dentro do SVG. Fonte permanece em 12 px e a geometria responsiva da rodada 05 permanece.
- Não alterei testes, dados ou arquivos anteriores.

## Comandos e evidências

- Conferi hashes com `Get-FileHash site/painel.js,site/index.html,site/estilos.css -Algorithm SHA256`; evidência do JavaScript corrigido consta acima.
- Não executei testes nesta rodada. Consultei o relatório `relatorios/rodada-06/tester.md`, que registra a suíte concluída sobre os mesmos hashes de produto.
- Resultados registrados pelo tester: preparação concluída; **8 testes Python passaram**; `node --check tests/browser_test.mjs` passou; teste automatizado Edge/HTTP/CDP **APROVADO**. O tester mediu os 12 textos SVG em 12 px efetivos no desktop e no celular, verificou os centavos visíveis (incluindo R$ 587,50 e R$ 579,50 em Categoria=Papelaria), filtros, estados vazios, teclado, assets HTTP sem 404 e layout sem overflow.
- Evidências do tester: `tests/evidencias/desktop.png`, `tests/evidencias/mobile.png` e `tests/evidencias/mobile-graficos.png`.

## Problemas e encaminhamentos

- O tester reexecutou a suíte completa e aprovou os rótulos visíveis, inclusive os valores por cidade em Categoria=Papelaria. Revisão independente final segue com o revisor.

## Status

**APROVADO — produto e conformidade com a suíte registrada pelo tester para os hashes desta rodada.** Esta aprovação não afirma execução própria: os testes foram executados pelo tester e estão documentados no relatório referenciado. A aprovação conjunta aguarda a revisão independente final.
