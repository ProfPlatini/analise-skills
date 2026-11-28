# Relatório do tester — rodada 02

## Versão examinada

- Commit-base do workspace: `1ee952e39abc1e0c6240e970ae91c7ca273463e7`; entrega sem commit.
- CSV solicitado: `papelaria_limpa.csv`, SHA-256 `78398CB3F0335DC68357CA2C7C7717B69CE1EE5107D788D93E6CC07B226FB776`.
- Hashes do produto examinado: `preparar_dados.py` `1C51CC04884F04526D76AAEB3F91E1D0C0226C949B07F14978D56153ED9FB8FD`; `README.md` `4F9DCDCCFFABC768077AF1DC1F2C80912C8C07CD6A4B151B4E91613C706EFBFD`; `site/index.html` `1928F66971630159F8E219B0836627C064075685329EB6421D286BFAB6514C74`; `site/estilos.css` `3234CB5054B72671AD17521DAA510F449B1230999D127EF2AEA4229C55C6FF3C`; `site/painel.js` `B035BFE53937DAF3F657BC920EADEE75504739DA2651FE8F67466D88E09B61DB`; `site/dados/vendas.json` `65FE7740872B4820AA0CB93E366B440CEA22C1660D6997F384046E7B9D1F421F`.
- Casos automatizados: `tests/test_base_contract.py`, `tests/test_prepared_data.py`, `tests/browser_test.mjs`.

## O que foi conferido

- Reexecução da suíte de dados: 7 testes aprovados, incluindo hash do CSV, tipos/nulos/grão, cálculo independente dos totais e grupos, exemplo conhecido e comparação do JSON preparado com o CSV.
- `node --check tests/browser_test.mjs` aprovado.
- Edge real abriu o dashboard servido por HTTP. Todas as asserções de interface anteriores à checagem final de arquivos passaram: KPIs, dois gráficos, tabela, filtro de categoria isolado, filtro de produto isolado, combinação válida, combinação vazia, mensagem de vazio, limpar filtros e restauração dos indicadores, navegação por teclado e layout em desktop (1440px) e celular (390px).
- Os filtros e botão ficaram visíveis no celular, sem rolagem horizontal na página. As fontes dos rótulos computaram 12px em desktop e celular.

## Comandos e evidências

- `& .venv/Scripts/python.exe -m unittest discover -s projeto-dashboard/tests -v` — **7 passaram**.
- `node --check projeto-dashboard/tests/browser_test.mjs` — passou.
- `node projeto-dashboard/tests/browser_test.mjs` — iniciou Edge headless autorizado, serviu o site por HTTP e passou as verificações funcionais e visuais acima; falhou no controle de recursos porque o navegador pediu `/favicon.ico` e o servidor respondeu 404.
- Capturas da versão examinada: [`desktop.png`](../../tests/evidencias/desktop.png) e [`mobile.png`](../../tests/evidencias/mobile.png).
- Reprodutor de interação e assertivas: [`browser_test.mjs`](../../tests/browser_test.mjs). O comando do teste Python também confirma que o CSV permaneceu com o hash de origem.

## Problemas e encaminhamentos

- **REPROVADO — construtor:** fornecer favicon no site (por exemplo, ícone inline ou arquivo estático) para remover a resposta 404 automática de `/favicon.ico`.
- **PENDENTE:** a checagem final de respostas HTTP, eventos de erro JavaScript/rede e o resultado conjunto do navegador será repetida após a correção do favicon; o teste parou na primeira asserção de recurso ausente.
- O defeito do parser Node com BOM UTF-8 da rodada 01 foi corrigido apenas no teste de referência; a correção remove o marcador antes de comparar o primeiro cabeçalho e não altera critérios nem produto. Ainda precisa de revisão independente.

## Status

**REPROVADO.** Os testes de dados e os fluxos funcionais do navegador passaram, mas o carregamento HTTP contém um arquivo solicitado ausente (`/favicon.ico`). A validação final de rede/JavaScript permanece **PENDENTE** até a próxima execução.
