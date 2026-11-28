# Relatório do construtor — rodada 01

## Versão examinada

- Commit-base do workspace: `1ee952e39abc1e0c6240e970ae91c7ca273463e7` (os arquivos desta entrega ainda não estão commitados).
- CSV solicitado: `papelaria_limpa.csv`, SHA-256 `78398CB3F0335DC68357CA2C7C7717B69CE1EE5107D788D93E6CC07B226FB776`.
- SHA-256 da entrega: `preparar_dados.py` `1C51CC04884F04526D76AAEB3F91E1D0C0226C949B07F14978D56153ED9FB8FD`; `README.md` `4F9DCDCCFFABC768077AF1DC1F2C80912C8C07CD6A4B151B4E91613C706EFBFD`; `site/index.html` `1928F66971630159F8E219B0836627C064075685329EB6421D286BFAB6514C74`; `site/estilos.css` `58B9CCBD7A323127B58256B9EF4AEF71B21868CA75AEA6F8D24E1A1BD5B11C56`; `site/painel.js` `B035BFE53937DAF3F657BC920EADEE75504739DA2651FE8F67466D88E09B61DB`; `site/dados/vendas.json` `65FE7740872B4820AA0CB93E366B440CEA22C1660D6997F384046E7B9D1F421F`.

## Construção

- Criado `preparar_dados.py` com pandas para ler a cópia tratada, validar esquema, ausências, IDs únicos e a fórmula do valor; escreve JSON compatível com hospedagem estática sem modificar o CSV.
- Criado `site/` com HTML, CSS responsivo, JavaScript sem bibliotecas externas e dados preparados. Inclui valor vendido, IDs de vendas distintas, ticket médio, barras por categoria e cidade, tabela paginada, filtros de categoria/produto, botão de limpeza e estado vazio.
- Documentado o grão (uma linha por `id_venda`), as definições, o processamento prévio da base e as limitações no README.
- Os gráficos comparam categorias e cidades por valor vendido, conforme as recomendações de visualização. Evitei atribuir lucro aos valores da base.

## Comandos e evidências

- Executado de `projeto-dashboard`: `..\.venv\Scripts\python.exe preparar_dados.py` — terminou com código 0 e informou `180 vendas; R$ 20,059.00`; saída em `site/dados/vendas.json`.
- Não executei testes de dados ou interface nesta etapa. Esses testes pertencem ao tester e estão **PENDENTES**.
- O conjunto examinado pela equipe está neste diretório, incluindo o CSV original fora de `projeto-dashboard/`; nenhum arquivo da atividade anterior foi alterado.

## Problemas e encaminhamentos

- Sem problemas conhecidos na construção. A suíte de testes e a revisão independente ainda precisam conferir cálculos, filtros, acessibilidade, carregamento HTTP e layout em telas grandes e pequenas.
- Encaminhado ao tester para execução; eventuais defeitos de produto voltam ao construtor.

## Status

**APROVADO — etapa de construção entregue.** Testes e revisão independente: **PENDENTES**; portanto, isto não representa aprovação conjunta do projeto.
