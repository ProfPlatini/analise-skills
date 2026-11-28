# Relatório do tester — rodada 04

## Versão examinada

- Commit-base: `1ee952e39abc1e0c6240e970ae91c7ca273463e7`; arquivos da entrega não estão commitados.
- CSV limpo: SHA-256 `78398CB3F0335DC68357CA2C7C7717B69CE1EE5107D788D93E6CC07B226FB776`. CSV bruto preservado: SHA-256 `BF95B7609E30EB7E3E6A30CFC16E43D9FB5BDFC48A410E49148CCEB92E2494FF`.
- Hashes do produto: `preparar_dados.py` `1C51CC04884F04526D76AAEB3F91E1D0C0226C949B07F14978D56153ED9FB8FD`; `README.md` `C1CF8945873706FC8C238A276965C704E79A8BC6BFC07B17DBCCC52AF1747268`; `site/index.html` `2F4A4481A214E4105703DAAA404C6225E5812D226333942328622260BCCE565E`; `site/estilos.css` `3234CB5054B72671AD17521DAA510F449B1230999D127EF2AEA4229C55C6FF3C`; `site/painel.js` `B035BFE53937DAF3F657BC920EADEE75504739DA2651FE8F67466D88E09B61DB`; `site/dados/vendas.json` `65FE7740872B4820AA0CB93E366B440CEA22C1660D6997F384046E7B9D1F421F`; `site/favicon.svg` `E638C7B6E8008D69FFDAA2BC26BD7909730CB524964557FB2B984123058288EC`; `site/favicon.ico` `99AA455AF8F67F69F3EAF235733839FD651BCB0D2AD4399EA7C9A46DD2A73C4B`.
- Hashes dos testes: `test_base_contract.py` `94E038984CD632DE1A5B5FBC14F8EF7BF4006F5AD74F11C3B4932F5E393F839E`; `test_prepared_data.py` `74C51183817681881A7C43A0DE3CEA2CBF34EB23DB3BDB23B4685C59E3DE0EB5`; `browser_test.mjs` `52A8E772B419258B66F7B56A3D51F8A005D4CB40BA2B7D394C7EDE3EBB41225D`.

## O que foi conferido

- Reconstruí independentemente a limpeza do CSV bruto: 182 linhas de origem, duas linhas excedentes de duplicatas exatas (`V0010` e `V0020`), sem IDs conflitantes. Após remover apenas as duplicatas exatas, confirmei seis cidades com espaços externos, três categorias `acessórios` com capitalização divergente e quatro pagamentos vazios; padronizei esses campos conforme a documentação, preenchi vazios como `Não informado` e recalculei `valor_venda`. O resultado bate linha a linha com as 180 linhas de `papelaria_limpa.csv`.
- Ambos os CSVs permaneceram byte a byte preservados pelos hashes registrados. O CSV tratado tem as nove colunas esperadas, nenhum nulo e 180 IDs distintos.
- Recalculei independentemente o total (R$ 20.059,00), 548 unidades e grupos por categoria. O exemplo pequeno de duas vendas confirmou total de R$ 17,50 e ticket de R$ 8,75.
- A preparação produziu 180 registros JSON iguais ao CSV tratado, sem alteração de valores/linhas, e validou a fórmula de `valor_venda`.
- Em Edge real via HTTP, comparei indicadores, gráficos e tabela a agregações calculadas desde o CSV; testei categoria e produto isolados, filtros combinados, seleção vazia, mensagem vazia, limpar e restauração dos valores. Não apareceu `NaN` ou `undefined`.
- Testei teclado nos filtros, rótulos associados e legíveis, viewport desktop 1440px e celular 390px sem rolagem horizontal indevida. Todos os controles ficaram visíveis e utilizáveis.
- HTML, CSS, JavaScript, JSON e favicons carregaram sem 404; `favicon.svg` e `favicon.ico` responderam HTTP 200. Não houve erro JavaScript ou de rede.

## Comandos e evidências

Executados do diretório `projeto-dashboard`:

```powershell
..\.venv\Scripts\python.exe preparar_dados.py
..\.venv\Scripts\python.exe -m unittest discover -s tests -v
node --check tests/browser_test.mjs
node tests/browser_test.mjs
```

- Preparação: código 0; 180 vendas e R$ 20.059,00.
- Python: **8 testes passaram**.
- Node syntax: passou.
- Edge/HTTP/CDP: **APROVADO** para carregamento, assets, JavaScript, métricas, gráficos, tabela, filtros, vazio, limpar, teclado, desktop e celular.
- Evidências visuais: [`desktop.png`](../../tests/evidencias/desktop.png) e [`mobile.png`](../../tests/evidencias/mobile.png). Código dos testes em [`tests/`](../../tests/).

## Problemas e encaminhamentos

- As falhas de interface das rodadas 01 (`11px`) e 02 (`/favicon.ico` ausente), e a lacuna de cobertura de duplicatas identificada na rodada 03, foram corrigidas e reexecutadas. O histórico está preservado nos relatórios anteriores.
- Encaminhado ao revisor para conferência independente desta mesma versão e do teste de reconciliação do CSV bruto.

## Status

**REPROVADO após revisão independente.** A execução registrada acima passou, mas o revisor mediu no Edge os textos dos gráficos em apenas 7,52px e 6,83px no celular, abaixo do requisito de legibilidade. A suíte da rodada ainda não cobria o tamanho efetivo dos textos SVG. A correção e a nova execução ficam para a rodada 05; os resultados originais desta rodada foram preservados.
