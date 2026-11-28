# Relatório do construtor — rodada 03

## Versão examinada

- Commit-base: `1ee952e39abc1e0c6240e970ae91c7ca273463e7` (entrega ainda não commitada).
- SHA-256 de `README.md`: `C1CF8945873706FC8C238A276965C704E79A8BC6BFC07B17DBCCC52AF1747268`.
- SHA-256: `site/index.html` `2F4A4481A214E4105703DAAA404C6225E5812D226333942328622260BCCE565E`; `site/favicon.svg` `E638C7B6E8008D69FFDAA2BC26BD7909730CB524964557FB2B984123058288EC`; `site/favicon.ico` `99AA455AF8F67F69F3EAF235733839FD651BCB0D2AD4399EA7C9A46DD2A73C4B`.
- Arquivos de produto sem alteração nesta rodada: CSS `3234CB5054B72671AD17521DAA510F449B1230999D127EF2AEA4229C55C6FF3C`, JS `B035BFE53937DAF3F657BC920EADEE75504739DA2651FE8F67466D88E09B61DB`, JSON `65FE7740872B4820AA0CB93E366B440CEA22C1660D6997F384046E7B9D1F421F`.

## Alteração

- Declarei `site/favicon.svg` como ícone principal no HTML e adicionei um arquivo `.ico` válido em `site/favicon.ico` para a requisição automática do Edge observada pelo tester.
- Atualizei o README para incluir `node tests/browser_test.mjs` na suíte reproduzível; documentei que usa Node 26 e Edge local, inicia HTTP temporário e salva evidências em `tests/evidencias/`.
- Nenhum teste, relatório anterior ou arquivo de dados foi alterado.

## Comandos e evidências

- Gerado o `.ico` localmente com Python padrão (`struct` e `zlib`) por meio de `..\.venv\Scripts\python.exe -` na pasta `projeto-dashboard`; arquivo produzido: 147 bytes, contendo PNG de 32 × 32.
- Comandos de teste documentados no README: `..\.venv\Scripts\python.exe -m unittest discover -s tests -v` e `node tests/browser_test.mjs` (ainda não reexecutados pelo construtor).
- Conferidos hashes com `Get-FileHash ... -Algorithm SHA256`; hashes estão na seção de versão acima.
- A rodada 02 do tester informou 7 testes Python, `node --check` e as asserções do Edge aprovados; faltou somente a resposta HTTP do favicon. Não repeti testes nem HTTP nesta etapa. A revalidação da rodada 03 está **PENDENTE**.

## Problemas e encaminhamentos

- Encaminhado ao tester para repetir a verificação HTTP e confirmar o carregamento de `/favicon.ico` e os critérios previamente aprovados.

## Status

**APROVADO — correção de produto implementada.** Revalidação do tester e revisão final: **PENDENTES**.
