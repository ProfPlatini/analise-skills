# Relatório do revisor — rodada 05

## Versão examinada

- Commit-base: `1ee952e39abc1e0c6240e970ae91c7ca273463e7`; entrega sem commit.
- CSV tratado `papelaria_limpa.csv`: SHA-256 `78398CB3F0335DC68357CA2C7C7717B69CE1EE5107D788D93E6CC07B226FB776`; bruto `vendas_papelaria.csv`: `BF95B7609E30EB7E3E6A30CFC16E43D9FB5BDFC48A410E49148CCEB92E2494FF`.
- Produto: `preparar_dados.py` `1C51CC04884F04526D76AAEB3F91E1D0C0226C949B07F14978D56153ED9FB8FD`; `README.md` `C1CF8945873706FC8C238A276965C704E79A8BC6BFC07B17DBCCC52AF1747268`; `site/index.html` `2F4A4481A214E4105703DAAA404C6225E5812D226333942328622260BCCE565E`; `site/estilos.css` `3234CB5054B72671AD17521DAA510F449B1230999D127EF2AEA4229C55C6FF3C`; `site/painel.js` `A8EC5B0FA80482895099DE387E88DD6A7DA08325A9B57F37123D01E9677E122B`; `site/dados/vendas.json` `65FE7740872B4820AA0CB93E366B440CEA22C1660D6997F384046E7B9D1F421F`; favicons: `favicon.svg` `E638C7B6E8008D69FFDAA2BC26BD7909730CB524964557FB2B984123058288EC`, `favicon.ico` `99AA455AF8F67F69F3EAF235733839FD651BCB0D2AD4399EA7C9A46DD2A73C4B`.
- Testes: `test_base_contract.py` `94E038984CD632DE1A5B5FBC14F8EF7BF4006F5AD74F11C3B4932F5E393F839E`; `test_prepared_data.py` `74C51183817681881A7C43A0DE3CEA2CBF34EB23DB3BDB23B4685C59E3DE0EB5`; `browser_test.mjs` `57066241658901624B9450346C4F69DA3C2A6372549FC65FD82EC19B9E5753AA`.
- Relatórios conferidos: `relatorios/rodada-05/construtor.md` e `relatorios/rodada-05/tester.md`.

## Revisão

- Confirmei que o construtor refez o `viewBox` na largura do painel, usa `ResizeObserver` e aumentou os rótulos SVG a 12px. O tester acrescentou medições por `getComputedStyle` e `getScreenCTM`; reporta 12px efetivos nos textos dos dois gráficos em 1440px e 390px. Inspecionei a captura adicional `tests/evidencias/mobile-graficos.png`; os textos estão visíveis e legíveis.
- A cobertura da limpeza do CSV bruto continua reproduzível: o teste confere duplicatas, regras de padronização/preenchimento e igualdade linha a linha com o CSV tratado. O parser Node remove o BOM do primeiro cabeçalho sem alterar dados.
- O tester registra preparação, 8 testes Python, sintaxe Node e Edge/HTTP aprovados; os filtros, cálculo dos indicadores, gráficos e tabela, estado vazio, limpar, teclado, arquivos HTTP e ausência de `NaN`/erros também foram cobertos. Os hashes lidos coincidem com os do relatório de rodada 05.

## Problema encontrado e reprodução

- **Os valores nos rótulos visíveis dos gráficos arredondam centavos.** `site/painel.js` define `formatShort` com `integer.format(value)`, mas não informa que o valor está arredondado. Reproduzir: selecione `Papelaria` no filtro Categoria; o gráfico por cidade deve incluir Santos e Sorocaba. Recalculei desde `papelaria_limpa.csv` e obtive Santos `R$ 579,50` e Sorocaba `R$ 587,50`; os rótulos visíveis exibem `R$ 580` e `R$ 588`. O `title` e o `aria-label` preservam os centavos, mas a informação visível sugere valores exatos diferentes.
- Encaminhado ao construtor para exibir centavos quando necessários (mantendo a formatação compacta nos valores inteiros) ou identificar claramente que os rótulos estão arredondados. Encaminhado ao tester para incluir a comparação do texto visível contra esses dois valores com filtro aplicado.

## Comandos e evidências

- Recálculo independente: `.venv/Scripts/python.exe -c "import pandas as pd; d=pd.read_csv('papelaria_limpa.csv'); x=d[d.categoria=='Papelaria']; print(x.assign(valor=x.quantidade*x.preco_unitario).groupby('cidade').valor.sum().to_dict())"` — resultado `{'Campinas': 937.0, 'Santos': 579.5, 'Sorocaba': 587.5}`.
- Verificação de lógica: `rg -n "formatShort|integer.format" projeto-dashboard/site/painel.js`; o valor curto do rótulo visível é formatado sem casas decimais. O teste atual confirma o agregado completo pelo `aria-label`, mas não confere o texto dos valores no SVG.
- Evidência visual: `tests/evidencias/mobile-graficos.png`; teste de navegador e medições responsivas: `tests/browser_test.mjs` e `relatorios/rodada-05/tester.md`.

## Status

**REPROVADO.** A correção de legibilidade mobile e as verificações anteriores passaram, mas os valores visíveis dos gráficos omitem/arredondam centavos em filtros válidos. Correção e nova execução das verificações afetadas ficam pendentes.
