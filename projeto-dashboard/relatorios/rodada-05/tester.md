# Relatório do tester — rodada 05

## Versão examinada

- Commit-base `1ee952e39abc1e0c6240e970ae91c7ca273463e7`; entrega sem commit.
- CSV tratado `papelaria_limpa.csv`: SHA-256 `78398CB3F0335DC68357CA2C7C7717B69CE1EE5107D788D93E6CC07B226FB776`. CSV bruto `vendas_papelaria.csv`: SHA-256 `BF95B7609E30EB7E3E6A30CFC16E43D9FB5BDFC48A410E49148CCEB92E2494FF`.
- Produto: `preparar_dados.py` `1C51CC04884F04526D76AAEB3F91E1D0C0226C949B07F14978D56153ED9FB8FD`; `README.md` `C1CF8945873706FC8C238A276965C704E79A8BC6BFC07B17DBCCC52AF1747268`; `site/index.html` `2F4A4481A214E4105703DAAA404C6225E5812D226333942328622260BCCE565E`; `site/estilos.css` `3234CB5054B72671AD17521DAA510F449B1230999D127EF2AEA4229C55C6FF3C`; `site/painel.js` `A8EC5B0FA80482895099DE387E88DD6A7DA08325A9B57F37123D01E9677E122B`; `site/dados/vendas.json` `65FE7740872B4820AA0CB93E366B440CEA22C1660D6997F384046E7B9D1F421F`; `site/favicon.svg` `E638C7B6E8008D69FFDAA2BC26BD7909730CB524964557FB2B984123058288EC`; `site/favicon.ico` `99AA455AF8F67F69F3EAF235733839FD651BCB0D2AD4399EA7C9A46DD2A73C4B`.
- Testes: `test_base_contract.py` `94E038984CD632DE1A5B5FBC14F8EF7BF4006F5AD74F11C3B4932F5E393F839E`; `test_prepared_data.py` `74C51183817681881A7C43A0DE3CEA2CBF34EB23DB3BDB23B4685C59E3DE0EB5`; `browser_test.mjs` `57066241658901624B9450346C4F69DA3C2A6372549FC65FD82EC19B9E5753AA`.

## O que foi conferido

- O teste independente reconstrói a limpeza a partir do CSV bruto: 182 linhas, duas ocorrências excedentes de duplicatas exatas (`V0010`, `V0020`), seis cidades com espaços externos, três categorias com diferença de caixa e quatro pagamentos vazios. Reproduz as regras documentadas, calcula `valor_venda` e compara todas as linhas com a base tratada. Não há IDs duplicados com conteúdo conflitante.
- Os CSVs bruto e tratado foram preservados byte a byte; as nove colunas obrigatórias, tipos, datas, ausência de nulos e IDs únicos foram conferidos.
- Totais e agrupamentos são recalculados independentemente; exemplo conhecido confere. O JSON preparado corresponde registro a registro ao CSV tratado.
- No Edge via HTTP, validei recursos 200, ausência de erros JavaScript/rede/404 e correspondência dos KPIs, gráficos e tabela com a referência do CSV. Testei filtros isolados e combinados, seleção vazia, mensagem vazia, limpar e restauração dos indicadores, navegação por teclado e layout em 1440px e 390px sem rolagem horizontal da página.
- A nova medição dos textos SVG usa `getComputedStyle(text).fontSize * Math.hypot(text.getScreenCTM().b, text.getScreenCTM().d)`. Todos os rótulos e valores dos gráficos por categoria e cidade mediram **12px efetivos** tanto em desktop quanto em celular, atendendo ao limite adotado para os rótulos dos filtros.

## Comandos e evidências

Executados do diretório `projeto-dashboard`:

```powershell
..\.venv\Scripts\python.exe preparar_dados.py
..\.venv\Scripts\python.exe -m unittest discover -s tests -v
node --check tests/browser_test.mjs
node tests/browser_test.mjs
```

- Preparação: código 0; 180 vendas, R$ 20.059,00.
- Python: **8 testes passaram**.
- `node --check`: passou.
- Edge/HTTP/CDP: **APROVADO**; console sem erros, assets/favicons HTTP 200 e todas as interações e medições responsivas passaram.
- Capturas: [`desktop.png`](../../tests/evidencias/desktop.png), [`mobile.png`](../../tests/evidencias/mobile.png) e [`mobile-graficos.png`](../../tests/evidencias/mobile-graficos.png). Código dos testes em [`tests/`](../../tests/).

## Problemas e encaminhamentos

- A rodada 04 foi reprovada após o revisor medir os rótulos SVG abaixo de 12px efetivos no celular. O construtor redesenhou os SVG na largura real do painel e aumentou seus textos; esta suíte mediu novamente ambas as telas.
- Encaminhado ao revisor para revisão independente dos novos hashes, da correção SVG e das evidências desta rodada.

## Status

**REPROVADO após revisão independente.** Os testes registrados passaram, mas a revisão encontrou que os rótulos visíveis dos gráficos arredondavam valores em reais inteiros, sem centavos. O caso Categoria=`Papelaria` deve exibir R$ 579,50 e R$ 587,50 por cidade; nossa asserção anterior conferia o `aria-label`, que já tinha precisão, e não o texto visível. A correção do produto e dos testes, com nova execução integral, fica para a rodada 06; os resultados da rodada 05 foram preservados.
