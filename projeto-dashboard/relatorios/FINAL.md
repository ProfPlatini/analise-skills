# Relatório final — painel de vendas da papelaria

## Versão examinada

- Base do workspace: commit `1ee952e39abc1e0c6240e970ae91c7ca273463e7`; os arquivos novos continuam sem commit.
- CSV tratado `papelaria_limpa.csv`: SHA-256 `78398CB3F0335DC68357CA2C7C7717B69CE1EE5107D788D93E6CC07B226FB776`.
- CSV bruto preservado `vendas_papelaria.csv`: SHA-256 `BF95B7609E30EB7E3E6A30CFC16E43D9FB5BDFC48A410E49148CCEB92E2494FF`.
- Arquivos principais: `preparar_dados.py` `1C51CC04884F04526D76AAEB3F91E1D0C0226C949B07F14978D56153ED9FB8FD`; `README.md` `C1CF8945873706FC8C238A276965C704E79A8BC6BFC07B17DBCCC52AF1747268`; `site/index.html` `2F4A4481A214E4105703DAAA404C6225E5812D226333942328622260BCCE565E`; `site/estilos.css` `3234CB5054B72671AD17521DAA510F449B1230999D127EF2AEA4229C55C6FF3C`; `site/painel.js` `2A19CCF60C766E9C8EF4D7B9F8AEDEED2D99BA566D84E66D0DF7B51C4FCBAEAB`; `site/dados/vendas.json` `65FE7740872B4820AA0CB93E366B440CEA22C1660D6997F384046E7B9D1F421F`; `site/favicon.svg` `E638C7B6E8008D69FFDAA2BC26BD7909730CB524964557FB2B984123058288EC`; `site/favicon.ico` `99AA455AF8F67F69F3EAF235733839FD651BCB0D2AD4399EA7C9A46DD2A73C4B`.
- Hashes dos testes: `tests/test_base_contract.py` `94E038984CD632DE1A5B5FBC14F8EF7BF4006F5AD74F11C3B4932F5E393F839E`; `tests/test_prepared_data.py` `74C51183817681881A7C43A0DE3CEA2CBF34EB23DB3BDB23B4685C59E3DE0EB5`; `tests/browser_test.mjs` `1A349986F41618889C7694BCB563762DF08F2BF78254C7312E2C2297B0B250E4`.

## Entrega

- Criado um dashboard estático em `site/`, alimentado por JSON preparado com Python e pandas. `site/` é a pasta publicável em hospedagem estática.
- Cada linha representa uma venda identificada por `id_venda`. O painel apresenta valor vendido, contagem distinta de vendas, ticket médio, dois gráficos, tabela paginada e filtros de categoria e produto. Os filtros atualizam todos os elementos, incluem ação para limpar e estado vazio.
- Os gráficos mostram valores em reais com centavos e rótulos de 12 px efetivos em computador e celular. O ticket médio é valor vendido dividido pela quantidade de IDs distintos; valor vendido não é lucro.
- A base apresenta 180 vendas, 548 unidades, R$ 20.059,00 vendidos e ticket médio de R$ 111,44. A comparação independente dos CSVs confirma que a base tratada resulta de 182 linhas brutas após remover duas duplicatas exatas (`V0010` e `V0020`), padronizar os campos documentados e calcular `valor_venda`.
- Os CSVs originais não foram alterados. O README documenta definições, limitações, preparação, testes e execução local.

## Testes e revisão

- O tester executou a preparação, **8 testes Python**, `node --check` e testes automatizados no Edge real via HTTP/CDP. Passaram as verificações de preservação e limpeza dos dados, cálculos independentes, correspondência entre dados e painel, filtros isolados/combinados/vazios, botão limpar, teclado, ausência de `NaN`, recursos HTTP sem 404, erros de JavaScript/rede e layouts em 1440 px e 390 px.
- Os textos SVG foram medidos em 12 px efetivos nas duas larguras. Os rótulos visíveis mantêm centavos; o caso Categoria=Papelaria confere Campinas R$ 937,00, Sorocaba R$ 587,50 e Santos R$ 579,50.
- Construtor, tester e revisor aprovaram os mesmos hashes na rodada 06. Os relatórios anteriores preservam as falhas encontradas e corrigidas durante o ciclo.
- Relatórios finais: [construtor](rodada-06/construtor.md), [tester](rodada-06/tester.md) e [revisor](rodada-06/revisor.md). Capturas: [`desktop.png`](../tests/evidencias/desktop.png), [`mobile.png`](../tests/evidencias/mobile.png) e [`mobile-graficos.png`](../tests/evidencias/mobile-graficos.png).

## Como repetir

No terminal do VS Code, abra `projeto-dashboard` e execute:

```powershell
..\.venv\Scripts\python.exe preparar_dados.py
..\.venv\Scripts\python.exe -m unittest discover -s tests -v
node --check tests/browser_test.mjs
node tests/browser_test.mjs
```

Para abrir o dashboard por HTTP local, ainda dentro de `projeto-dashboard`:

```powershell
Set-Location site
..\..\.venv\Scripts\python.exe -m http.server 8000
```

Abra `http://localhost:8000`. Interrompa o servidor com `Ctrl+C`.

## Status conjunto

**APROVADO.** Todos os testes obrigatórios passaram na versão registrada; construtor, tester e revisor aprovaram a mesma versão e não há pendências conhecidas.
