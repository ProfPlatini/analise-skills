# Relatório do tester — rodada 06

## Versão examinada

- Commit-base `1ee952e39abc1e0c6240e970ae91c7ca273463e7`; arquivos da entrega não estão commitados.
- CSV tratado `papelaria_limpa.csv`: SHA-256 `78398CB3F0335DC68357CA2C7C7717B69CE1EE5107D788D93E6CC07B226FB776`. CSV bruto `vendas_papelaria.csv`: SHA-256 `BF95B7609E30EB7E3E6A30CFC16E43D9FB5BDFC48A410E49148CCEB92E2494FF`.
- Produto: `preparar_dados.py` `1C51CC04884F04526D76AAEB3F91E1D0C0226C949B07F14978D56153ED9FB8FD`; `README.md` `C1CF8945873706FC8C238A276965C704E79A8BC6BFC07B17DBCCC52AF1747268`; `site/index.html` `2F4A4481A214E4105703DAAA404C6225E5812D226333942328622260BCCE565E`; `site/estilos.css` `3234CB5054B72671AD17521DAA510F449B1230999D127EF2AEA4229C55C6FF3C`; `site/painel.js` `2A19CCF60C766E9C8EF4D7B9F8AEDEED2D99BA566D84E66D0DF7B51C4FCBAEAB`; `site/dados/vendas.json` `65FE7740872B4820AA0CB93E366B440CEA22C1660D6997F384046E7B9D1F421F`; `site/favicon.svg` `E638C7B6E8008D69FFDAA2BC26BD7909730CB524964557FB2B984123058288EC`; `site/favicon.ico` `99AA455AF8F67F69F3EAF235733839FD651BCB0D2AD4399EA7C9A46DD2A73C4B`.
- Testes: `test_base_contract.py` `94E038984CD632DE1A5B5FBC14F8EF7BF4006F5AD74F11C3B4932F5E393F839E`; `test_prepared_data.py` `74C51183817681881A7C43A0DE3CEA2CBF34EB23DB3BDB23B4685C59E3DE0EB5`; `browser_test.mjs` `1A349986F41618889C7694BCB563762DF08F2BF78254C7312E2C2297B0B250E4`.

## O que foi conferido

- A suíte reconstrói a limpeza do CSV bruto e compara todas as linhas resultantes com a base tratada: 182 linhas brutas; duas linhas excedentes de duplicatas exatas nos IDs `V0010` e `V0020`; seis cidades com espaços externos; três valores de categoria com caixa divergente; quatro pagamentos ausentes; 180 linhas finais. IDs repetidos não têm conteúdo conflitante.
- Os hashes confirmam que ambos os CSVs continuam preservados. Esquema, tipos, datas, valores ausentes e 180 IDs únicos foram verificados.
- Totais e agrupamentos são recalculados independentemente. Conferi 548 unidades, total de R$ 20.059,00 e um exemplo pequeno conhecido (R$ 17,50 em duas vendas, ticket R$ 8,75).
- O preparador gera 180 registros JSON correspondentes ao CSV, verifica a fórmula `quantidade × preco_unitario` e mantém os dados de origem sem alterações.
- Em navegador Edge real via HTTP, a automação confere KPIs, valores de todos os gráficos SVG visíveis, linhas da tabela e dados agregados contra uma referência independente do CSV. Os rótulos visíveis de valor agora mantêm os centavos com `Intl.NumberFormat` pt-BR.
- Caso específico `Categoria=Papelaria`: o gráfico por cidade mostra Campinas R$ 937,00, Sorocaba R$ 587,50 e Santos R$ 579,50, sem arredondamento dos centavos.
- Testei filtros categoria/produto separados, combinação válida, seleção vazia, mensagem vazia, limpar e restauração, filtros por teclado, estado sem `NaN`/`undefined`, desktop 1440px e celular 390px sem overflow horizontal da página.
- O tamanho físico dos rótulos e valores SVG foi medido no DOM como `parseFloat(getComputedStyle(text).fontSize) × Math.hypot(text.getScreenCTM().b, text.getScreenCTM().d)`: todos os 12 textos verificados medem **12px efetivos** em desktop e celular.
- HTML, CSS, JS, JSON e favicons carregam por HTTP sem 404 ou erros de JavaScript/rede; ambos os favicons respondem HTTP 200.

## Comandos e evidências

Executados do diretório `projeto-dashboard`:

```powershell
..\.venv\Scripts\python.exe preparar_dados.py
..\.venv\Scripts\python.exe -m unittest discover -s tests -v
node --check tests/browser_test.mjs
node tests/browser_test.mjs
```

- Preparação: código 0; 180 vendas e total de R$ 20.059,00.
- Python: **8 testes passaram**.
- Node syntax check: passou.
- Edge/HTTP/CDP: **APROVADO** para carregamento, recursos, erros, cálculos, filtros, estados vazios, teclado, responsividade, moeda com centavos e legibilidade dos gráficos.
- Capturas desta versão: [`desktop.png`](../../tests/evidencias/desktop.png), [`mobile.png`](../../tests/evidencias/mobile.png) e [`mobile-graficos.png`](../../tests/evidencias/mobile-graficos.png). Testes reprodutíveis: [`tests/`](../../tests/).

## Problemas e encaminhamentos

- A rodada 05 foi reprovada após revisão por texto SVG pequeno no celular e valores visíveis arredondados. O construtor corrigiu responsividade e precisão dos rótulos; esta rodada repetiu toda a suíte e passou.
- Encaminhado ao revisor para revisão independente dos hashes e do caso `Categoria=Papelaria`.

## Status

**APROVADO pelo tester.** Todos os testes obrigatórios passaram nesta versão. A aprovação conjunta permanece **PENDENTE** da revisão independente final.
