# Relatório do revisor — rodada 06

## Versão examinada

- Commit-base: `1ee952e39abc1e0c6240e970ae91c7ca273463e7`; entrega sem commit.
- CSV tratado `papelaria_limpa.csv`: SHA-256 `78398CB3F0335DC68357CA2C7C7717B69CE1EE5107D788D93E6CC07B226FB776`; bruto `vendas_papelaria.csv`: `BF95B7609E30EB7E3E6A30CFC16E43D9FB5BDFC48A410E49148CCEB92E2494FF`.
- Produto: `preparar_dados.py` `1C51CC04884F04526D76AAEB3F91E1D0C0226C949B07F14978D56153ED9FB8FD`; `README.md` `C1CF8945873706FC8C238A276965C704E79A8BC6BFC07B17DBCCC52AF1747268`; `site/index.html` `2F4A4481A214E4105703DAAA404C6225E5812D226333942328622260BCCE565E`; `site/estilos.css` `3234CB5054B72671AD17521DAA510F449B1230999D127EF2AEA4229C55C6FF3C`; `site/painel.js` `2A19CCF60C766E9C8EF4D7B9F8AEDEED2D99BA566D84E66D0DF7B51C4FCBAEAB`; `site/dados/vendas.json` `65FE7740872B4820AA0CB93E366B440CEA22C1660D6997F384046E7B9D1F421F`; `favicon.svg` `E638C7B6E8008D69FFDAA2BC26BD7909730CB524964557FB2B984123058288EC`; `favicon.ico` `99AA455AF8F67F69F3EAF235733839FD651BCB0D2AD4399EA7C9A46DD2A73C4B`.
- Testes: `test_base_contract.py` `94E038984CD632DE1A5B5FBC14F8EF7BF4006F5AD74F11C3B4932F5E393F839E`; `test_prepared_data.py` `74C51183817681881A7C43A0DE3CEA2CBF34EB23DB3BDB23B4685C59E3DE0EB5`; `browser_test.mjs` `1A349986F41618889C7694BCB563762DF08F2BF78254C7312E2C2297B0B250E4`.
- Relatórios examinados: `relatorios/rodada-06/construtor.md` e `relatorios/rodada-06/tester.md`.

## Revisão

- Confirmei que os hashes do produto e dos testes coincidem com os registrados pelo construtor e tester. O README contém os comandos para preparar, testar e abrir o site por HTTP local, e identifica `site/` como a pasta publicável.
- A preparação mantém as linhas da base tratada, valida esquema, ausências, IDs e `valor_venda`; a limpeza do CSV bruto é descrita e reconstruída nos testes, sem alterar os arquivos originais.
- Revisei a correção de legibilidade: os gráficos calculam o `viewBox` pela largura real do painel e redesenham em resize. O teste mede o tamanho efetivo por `getComputedStyle` e `getScreenCTM`; o relatório registra 12px em todos os textos dos dois gráficos, em 1440px e 390px. Inspecionei `tests/evidencias/mobile-graficos.png` e confirmei que os rótulos cabem e permanecem legíveis.
- Recalculei independentemente o caso que falhou na rodada 05 usando o CSV: para Categoria=Papelaria, Campinas totaliza R$ 937,00, Sorocaba R$ 587,50 e Santos R$ 579,50. O código usa `currency.format` nos valores visíveis, e o teste compara esses rótulos diretamente aos grupos calculados, incluindo os centavos.
- A revisão dos testes e do relatório final do tester confirma a suíte completa: preparação, 8 testes Python, checagem de sintaxe Node e teste de navegador Edge via HTTP. KPIs, gráficos e tabela são conferidos contra a referência, além de filtros isolados/combinados, estado vazio, limpar, teclado, ausência de `NaN`, recursos HTTP sem erros e layouts desktop/mobile.

## Problemas e pendências

- Não encontrei defeitos pendentes nesta versão. Os problemas registrados nas rodadas 04 e 05 foram corrigidos e os critérios afetados entraram na suíte final.

## Comandos e evidências

- Testes executados pelo tester, registrados em `relatorios/rodada-06/tester.md`:
  - `..\\.venv\\Scripts\\python.exe preparar_dados.py` — código 0; 180 vendas e R$ 20.059,00.
  - `..\\.venv\\Scripts\\python.exe -m unittest discover -s tests -v` — 8 testes aprovados.
  - `node --check tests/browser_test.mjs` — aprovado.
  - `node tests/browser_test.mjs` — Edge/HTTP/CDP aprovado, inclusive interações, valores em reais com centavos e legibilidade SVG.
- Evidências visuais da versão: `tests/evidencias/desktop.png`, `tests/evidencias/mobile.png` e `tests/evidencias/mobile-graficos.png`.
- Evidência de reconciliação e cálculos independentes: `tests/test_base_contract.py`; correspondência entre CSV e JSON: `tests/test_prepared_data.py`.

## Status

**APROVADO.** Construtor, tester e revisor aprovaram a mesma versão da rodada 06; os testes obrigatórios têm resultados registrados e não há pendências conhecidas.
