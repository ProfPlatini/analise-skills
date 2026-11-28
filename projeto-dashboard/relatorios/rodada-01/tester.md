# Relatório do tester — rodada 01

## Versão examinada

- Commit-base do workspace: `1ee952e39abc1e0c6240e970ae91c7ca273463e7`; arquivos da entrega sem commit.
- CSV solicitado: `papelaria_limpa.csv`, SHA-256 `78398CB3F0335DC68357CA2C7C7717B69CE1EE5107D788D93E6CC07B226FB776`.
- Hashes do produto conforme o relatório do construtor desta versão: `preparar_dados.py` `1C51CC04884F04526D76AAEB3F91E1D0C0226C949B07F14978D56153ED9FB8FD`; `README.md` `4F9DCDCCFFABC768077AF1DC1F2C80912C8C07CD6A4B151B4E91613C706EFBFD`; `site/index.html` `1928F66971630159F8E219B0836627C064075685329EB6421D286BFAB6514C74`; `site/estilos.css` `58B9CCBD7A323127B58256B9EF4AEF71B21868CA75AEA6F8D24E1A1BD5B11C56`; `site/painel.js` `B035BFE53937DAF3F657BC920EADEE75504739DA2651FE8F67466D88E09B61DB`; `site/dados/vendas.json` `65FE7740872B4820AA0CB93E366B440CEA22C1660D6997F384046E7B9D1F421F`.
- Testes criados pelo tester: `tests/test_base_contract.py`, `tests/test_prepared_data.py` e `tests/browser_test.mjs`.

## O que foi conferido

- O arquivo de origem permaneceu byte a byte igual ao hash registrado.
- Esquema, 180 linhas, IDs distintos, tipos numéricos, datas e ausência de nulos foram conferidos.
- Totais e agrupamentos foram recalculados linha a linha sem reutilizar a implementação do construtor; também foi testado um exemplo pequeno com resultado conhecido.
- O gerador foi executado; os 180 registros JSON e seus campos foram comparados à base limpa, e a fórmula de `valor_venda` foi recalculada.
- O Edge headless abriu a página servida por HTTP e carregou o painel e os dados. A primeira verificação visual encontrou rótulos dos filtros com 11px no desktop, abaixo do mínimo de 12px definido pelo teste.

## Comandos e evidências

- `& .venv/Scripts/python.exe -m unittest discover -s projeto-dashboard/tests -v` — **7 testes passaram**. O comando reproduzível e o resultado estão documentados aqui; os casos ficam em `tests/test_base_contract.py` e `tests/test_prepared_data.py`.
- `node --check projeto-dashboard/tests/browser_test.mjs` — passou.
- `node projeto-dashboard/tests/browser_test.mjs` — o primeiro início dentro da sandbox falhou ao abrir os canais internos do Edge (`Acesso negado`). A execução autorizada fora da sandbox abriu o navegador e identificou a falha de legibilidade: `Categoria` e `Produto` tinham fonte computada de 11px. A evidência dessa asserção está no resultado da execução reproduzível em `tests/browser_test.mjs`.
- O primeiro cálculo do teste Node também revelou um defeito no parser de referência do próprio teste: o CSV tem BOM UTF-8 antes do primeiro cabeçalho. O parser de teste foi corrigido para retirar esse marcador, sem mudar os critérios ou dados do produto. Esse ajuste de teste precisa ser conferido pelo revisor.

## Problemas e encaminhamentos

- **REPROVADO — construtor:** aumentar os rótulos dos filtros para pelo menos 12px. O construtor entregou essa correção na rodada 02.
- **PENDENTE:** filtros isolados e combinados, estado vazio, botão limpar, correspondência de gráficos e tabela, erros JavaScript/rede, teclado e dimensões mobile/desktop; a execução parou na falha de 11px antes desses casos.
- **PENDENTE — revisor:** conferir a correção do parser de referência do teste e revisar produto e evidências da versão final.

## Status

**REPROVADO.** Os 7 testes de dados passaram, mas a interface falhou no requisito de legibilidade. As demais verificações do navegador não foram executadas nesta versão e permanecem **PENDENTES**.
