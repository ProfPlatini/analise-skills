# Relatório do construtor — rodada 05

## Versão examinada

- Commit-base: `1ee952e39abc1e0c6240e970ae91c7ca273463e7`; arquivos de produto continuam sem commit.
- O único arquivo de produto alterado nesta rodada foi `site/painel.js`, SHA-256 `A8EC5B0FA80482895099DE387E88DD6A7DA08325A9B57F37123D01E9677E122B`.
- Hashes finais dos arquivos não alterados: `preparar_dados.py` `1C51CC04884F04526D76AAEB3F91E1D0C0226C949B07F14978D56153ED9FB8FD`; `README.md` `C1CF8945873706FC8C238A276965C704E79A8BC6BFC07B17DBCCC52AF1747268`; `site/index.html` `2F4A4481A214E4105703DAAA404C6225E5812D226333942328622260BCCE565E`; `site/estilos.css` `3234CB5054B72671AD17521DAA510F449B1230999D127EF2AEA4229C55C6FF3C`; `site/dados/vendas.json` `65FE7740872B4820AA0CB93E366B440CEA22C1660D6997F384046E7B9D1F421F`; `site/favicon.svg` `E638C7B6E8008D69FFDAA2BC26BD7909730CB524964557FB2B984123058288EC`; `site/favicon.ico` `99AA455AF8F67F69F3EAF235733839FD651BCB0D2AD4399EA7C9A46DD2A73C4B`.

## Correção

- A medição do tester confirmou que o `viewBox` fixo em 480 unidades reduzia texto para 7,52 px e 6,83 px no celular. Alterei os gráficos para definir o `viewBox` pela largura real do cartão, mantendo as coordenadas SVG próximas dos pixels renderizados.
- Rótulos de categoria e valores dos dois gráficos agora usam fonte de 12 px. O texto dos nomes longos é truncado com reticências, e os valores respeitam margem à direita do SVG.
- Incluí `ResizeObserver` para redesenhar os gráficos quando sua largura muda. O SVG continua dentro do cartão e não exige rolagem horizontal da página.
- Nenhum teste, dado, relatório anterior ou outro arquivo de produto foi alterado.

## Comandos e evidências

- Conferi hashes com `Get-FileHash ... -Algorithm SHA256`; o hash do JavaScript corrigido está acima.
- Não executei testes nesta etapa. As medições anteriores são do tester e a repetição com asserções de tamanho efetivo >=12 CSS px em todos os rótulos e valores, desktop e celular, está **PENDENTE**.

## Problemas e encaminhamentos

- Encaminhado ao tester para executar a suíte completa com a nova asserção de legibilidade dos SVGs, além de HTTP, filtros, teclado, valores e layout.

## Status

**APROVADO — correção do produto implementada para os hashes listados.** Revalidação do tester e aprovação conjunta: **PENDENTES**.
