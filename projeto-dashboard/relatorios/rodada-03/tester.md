# Relatório do tester — rodada 03

## Versão examinada

- Commit-base: `1ee952e39abc1e0c6240e970ae91c7ca273463e7`; entrega sem commit.
- CSV selecionado `papelaria_limpa.csv`: SHA-256 `78398CB3F0335DC68357CA2C7C7717B69CE1EE5107D788D93E6CC07B226FB776`.
- Produto: `preparar_dados.py` `1C51CC04884F04526D76AAEB3F91E1D0C0226C949B07F14978D56153ED9FB8FD`; `README.md` `C1CF8945873706FC8C238A276965C704E79A8BC6BFC07B17DBCCC52AF1747268`; `site/index.html` `2F4A4481A214E4105703DAAA404C6225E5812D226333942328622260BCCE565E`; `site/estilos.css` `3234CB5054B72671AD17521DAA510F449B1230999D127EF2AEA4229C55C6FF3C`; `site/painel.js` `B035BFE53937DAF3F657BC920EADEE75504739DA2651FE8F67466D88E09B61DB`; `site/dados/vendas.json` `65FE7740872B4820AA0CB93E366B440CEA22C1660D6997F384046E7B9D1F421F`; ícones `favicon.svg` `E638C7B6E8008D69FFDAA2BC26BD7909730CB524964557FB2B984123058288EC` e `favicon.ico` `99AA455AF8F67F69F3EAF235733839FD651BCB0D2AD4399EA7C9A46DD2A73C4B`.
- Testes: `test_base_contract.py` `A75379783162A7C2E3F4A158A6DAFBE129BDB87811A17816C9904FF1C0B01B2B`; `test_prepared_data.py` `74C51183817681881A7C43A0DE3CEA2CBF34EB23DB3BDB23B4685C59E3DE0EB5`; `browser_test.mjs` `52A8E772B419258B66F7B56A3D51F8A005D4CB40BA2B7D394C7EDE3EBB41225D`.

## O que foi conferido

- Preparação reproduzível: gerou 180 vendas e R$ 20.059,00.
- Os 7 testes Python passaram: hash e contrato da base limpa, cálculo independente e exemplo conhecido, e igualdade entre CSV tratado e JSON preparado.
- `node --check tests/browser_test.mjs` passou.
- Edge headless carregou a página por HTTP. Os testes de KPIs, gráficos, tabela, cada filtro, combinação válida, seleção vazia, limpar, teclado e tamanhos desktop/celular passaram. As capturas foram salvas novamente após a verificação final.
- Requisições diretas no navegador confirmaram HTTP 200 para `favicon.svg` e `favicon.ico`; não houve arquivo HTTP ausente, erro JavaScript ou erro de rede.

## Comandos e evidências

- `..\.venv\Scripts\python.exe preparar_dados.py` — 180 linhas, total R$ 20.059,00.
- `..\.venv\Scripts\python.exe -m unittest discover -s tests -v` — 7 testes passaram.
- `node --check tests/browser_test.mjs` — passou.
- `node tests/browser_test.mjs` — Edge/HTTP e interações passaram; evidências em [`desktop.png`](../../tests/evidencias/desktop.png) e [`mobile.png`](../../tests/evidencias/mobile.png). O teste mede os agregados dos gráficos, KPIs e linhas da tabela contra um cálculo independente do CSV.

## Problema encontrado e encaminhamento

- **REPROVADO — tester / cobertura:** a suíte ainda não reconstruía as regras de tratamento desde o `vendas_papelaria.csv` bruto. Ela provava a unicidade e integridade do CSV tratado, mas isso não demonstra que as duas duplicatas exatas do bruto foram removidas nem que a limpeza documentada produziu essa base. Vou acrescentar reconciliação independente do bruto, executar novamente toda a suíte e atualizar os hashes na rodada 04. O resultado desta rodada fica preservado.

## Status

**REPROVADO.** As verificações executadas passaram, porém a cobertura obrigatória do tratamento de duplicatas e regras de limpeza ainda está incompleta. A revisão final permanece **PENDENTE**.
