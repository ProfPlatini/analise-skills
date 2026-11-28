# Relatório do revisor — rodada 04

## Versão examinada

- Commit-base: `1ee952e39abc1e0c6240e970ae91c7ca273463e7`; produto sem commit.
- CSV tratado `papelaria_limpa.csv`: SHA-256 `78398CB3F0335DC68357CA2C7C7717B69CE1EE5107D788D93E6CC07B226FB776`.
- Produto: `preparar_dados.py` `1C51CC04884F04526D76AAEB3F91E1D0C0226C949B07F14978D56153ED9FB8FD`; `README.md` `C1CF8945873706FC8C238A276965C704E79A8BC6BFC07B17DBCCC52AF1747268`; `site/index.html` `2F4A4481A214E4105703DAAA404C6225E5812D226333942328622260BCCE565E`; `site/estilos.css` `3234CB5054B72671AD17521DAA510F449B1230999D127EF2AEA4229C55C6FF3C`; `site/painel.js` `B035BFE53937DAF3F657BC920EADEE75504739DA2651FE8F67466D88E09B61DB`; `site/dados/vendas.json` `65FE7740872B4820AA0CB93E366B440CEA22C1660D6997F384046E7B9D1F421F`; `favicon.svg` `E638C7B6E8008D69FFDAA2BC26BD7909730CB524964557FB2B984123058288EC`; `favicon.ico` `99AA455AF8F67F69F3EAF235733839FD651BCB0D2AD4399EA7C9A46DD2A73C4B`.
- Testes da versão: `test_base_contract.py` `94E038984CD632DE1A5B5FBC14F8EF7BF4006F5AD74F11C3B4932F5E393F839E`; `test_prepared_data.py` `74C51183817681881A7C43A0DE3CEA2CBF34EB23DB3BDB23B4685C59E3DE0EB5`; `browser_test.mjs` `52A8E772B419258B66F7B56A3D51F8A005D4CB40BA2B7D394C7EDE3EBB41225D`.
- Relatório de execução conferido: `relatorios/rodada-04/tester.md`.

## Revisão

- Conferi o gerador pandas, dados JSON, dashboard, README, ícones, testes e capturas de desktop e celular. O HTML usa caminhos relativos; o site não depende de serviço de aplicação. A preparação valida esquema, nulos, IDs e fórmula de valor vendido sem alterar a base.
- Recalculei por leitura independente dos CSVs: 182 linhas brutas, duas ocorrências excedentes de linhas idênticas, 180 registros tratados, 180 IDs, 548 unidades e R$ 20.059,00. Os hashes dos CSVs conferem com os registrados pelo tester; os IDs do JSON seguem os 180 IDs da base limpa.
- Revisei `test_base_contract.py`: a nova reconciliação parte do arquivo bruto, exige as duas duplicatas exatas documentadas, reaplica os tratamentos de cidade, categoria, pagamento vazio e `valor_venda`, e compara a tabela resultante linha a linha com `papelaria_limpa.csv`. A correção do parser Node para remover o BOM UTF-8 do primeiro cabeçalho é necessária e não muda dados nem afrouxa as asserções.
- O relatório do tester registra 8 testes Python aprovados, checagem de sintaxe Node e Edge real via HTTP aprovado para carregamento, métricas, gráficos, tabela, filtros, vazio, teclado, limpeza, assets e erros de rede/JavaScript. As capturas foram inspecionadas; o layout é organizado e filtros funcionam em ambos os tamanhos.

## Problema encontrado

- **Gráficos ilegíveis em viewport mobile.** O SVG usa viewBox de 480 unidades e textos de 11px para categorias e 10px para valores. O teste final desta rodada verificava somente os rótulos dos filtros, sem medir os textos dos gráficos. A medição de DOM no Edge para viewport de 390px encontrou o SVG com 328px de largura; a escala resultante exibe os textos em aproximadamente 7,52px e 6,83px. Em desktop, com SVG de 544px, os mesmos textos aparecem em 12,47px e 11,33px. Isso deixa os rótulos do gráfico pequenos demais no celular e não atende ao requisito de legibilidade em tela pequena.
- Encaminhado ao construtor para corrigir o tamanho renderizado dos textos dos gráficos e ao tester para incluir uma asserção de legibilidade dos rótulos de categoria e valores em desktop e mobile.

## Comandos e evidências

- Leitura/hash independente executada com `.venv/Scripts/python.exe -c ...`: `182` linhas brutas, `2` duplicatas excedentes, `180` linhas limpas/JSON, `180` IDs, `548` unidades e total calculado `20059.0`; hashes de ambos os CSVs conferem.
- Inspeção visual das capturas registradas no relatório do tester: `tests/evidencias/desktop.png` e `tests/evidencias/mobile.png`.
- Medição do Edge automatizado da rodada 04: `Emulation.setDeviceMetricsOverride` a 390px, `getBoundingClientRect()` do SVG e escala de texto por `getScreenCTM()`. Valores de mobile (7,52px e 6,83px) foram confirmados pelo tester; valores desktop (12,47px e 11,33px) foram recalculados a partir dos atributos de texto e escala renderizada.
- Testes registrados pelo tester: `..\\.venv\\Scripts\\python.exe -m unittest discover -s tests -v` — 8 aprovados; `node --check tests/browser_test.mjs` — aprovado; `node tests/browser_test.mjs` — Edge/HTTP aprovado. A cobertura desta execução não detectava o problema visual acima.

## Status

**REPROVADO.** Dados, cálculos e fluxos verificados estão consistentes, mas a legibilidade dos rótulos SVG em celular falha. Correção e nova execução completa dos testes ficam pendentes para a rodada seguinte.
