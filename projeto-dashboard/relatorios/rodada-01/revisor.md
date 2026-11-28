# Relatório do revisor — rodada 01

## Versão examinada

- Commit-base `1ee952e39abc1e0c6240e970ae91c7ca273463e7`; entrega sem commit.
- CSV `papelaria_limpa.csv`: SHA-256 `78398CB3F0335DC68357CA2C7C7717B69CE1EE5107D788D93E6CC07B226FB776`.
- Produto conforme construtor/tester: `preparar_dados.py` `1C51CC04884F04526D76AAEB3F91E1D0C0226C949B07F14978D56153ED9FB8FD`; `README.md` `4F9DCDCCFFABC768077AF1DC1F2C80912C8C07CD6A4B151B4E91613C706EFBFD`; `site/index.html` `1928F66971630159F8E219B0836627C064075685329EB6421D286BFAB6514C74`; `site/estilos.css` `58B9CCBD7A323127B58256B9EF4AEF71B21868CA75AEA6F8D24E1A1BD5B11C56`; `site/painel.js` `B035BFE53937DAF3F657BC920EADEE75504739DA2651FE8F67466D88E09B61DB`; `site/dados/vendas.json` `65FE7740872B4820AA0CB93E366B440CEA22C1660D6997F384046E7B9D1F421F`.

## Resultado e encaminhamento

- O tester registrou 7 testes de dados aprovados, mas o navegador encontrou os rótulos Categoria e Produto com 11px, abaixo do critério de 12px. Os demais testes de interface ficaram pendentes após essa falha.
- A revisão formal independente de produto, testes e evidências ficou **PENDENTE** nesta rodada, pois a interface falhou nos testes e a execução do navegador foi interrompida antes das demais verificações.
- Encaminhamento registrado: construtor corrigir o tamanho dos rótulos; tester repetir a suíte e as verificações de interface.

## Status

**REPROVADO** para esta versão. Não representa aprovação conjunta.
