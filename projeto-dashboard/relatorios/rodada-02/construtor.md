# Relatório do construtor — rodada 02

## Versão examinada

- Commit-base: `1ee952e39abc1e0c6240e970ae91c7ca273463e7` (arquivos não commitados).
- SHA-256 da correção em `site/estilos.css`: `3234CB5054B72671AD17521DAA510F449B1230999D127EF2AEA4229C55C6FF3C`.
- Os demais hashes de `preparar_dados.py`, `README.md`, `site/index.html`, `site/painel.js` e `site/dados/vendas.json` permanecem iguais aos da rodada 01; versão completa listada em `rodada-01/construtor.md`.

## Alteração

- Ajustado o tamanho dos rótulos dos filtros Categoria e Produto de 11 px para 12 px em `site/estilos.css`, atendendo ao critério de legibilidade informado pelo tester. A regra vale em telas grandes e pequenas.
- Nenhum teste, relatório anterior ou dado foi alterado.

## Comandos e evidências

- Conferi o hash da folha de estilos com `Get-FileHash ... -Algorithm SHA256`; evidência: `3234CB5054B72671AD17521DAA510F449B1230999D127EF2AEA4229C55C6FF3C`.
- Não executei novamente testes nesta etapa. A rodada 01 do tester informou que 7 testes Python passaram e a validação em Edge/HTTP encontrou a legibilidade dos filtros; a nova execução do tester está **PENDENTE**.

## Problemas e encaminhamentos

- Encaminhado ao tester para repetir os testes de interface e os fluxos afetados pelos filtros. Outros critérios de interface ainda não executados na rodada anterior continuam pendentes até a nova rodada.

## Status

**APROVADO — correção de produto implementada.** Revalidação do tester e revisão final: **PENDENTES**.
