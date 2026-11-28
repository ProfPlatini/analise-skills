# Resumo do tratamento - vendas_papelaria.csv

## Estrutura e perfil

- Original: 182 linhas e 8 colunas. Cópia limpa: 180 linhas e 9 colunas, incluindo `valor_venda`.
- Granularidade: uma linha por venda; `id_venda` identifica a venda.
- Chave: 180 IDs distintos no original; 180 após a limpeza.
- Intervalo de `data`: 2026-01-01 a 2026-03-31.

| Coluna | Tipo observado | Vazios | Distintos preenchidos | Exemplo |
|---|---|---:|---:|---|
| `id_venda` | identificador | 0 | 180 | V0001 |
| `data` | data (ISO) | 0 | 90 | 2026-01-01 |
| `cidade` | texto/categoria | 0 | 6 | Campinas |
| `categoria` | texto/categoria | 0 | 4 | Livros |
| `produto` | texto/categoria | 0 | 6 | Caderno |
| `quantidade` | inteiro | 0 | 5 | 1 |
| `preco_unitario` | decimal | 0 | 6 | 3.5 |
| `forma_pagamento` | texto/categoria | 4 | 3 | Pix |

## Problemas encontrados

- **Duplicatas exatas:** 2 linhas excedentes, nos IDs V0010, V0020. IDs repetidos com conteúdo diferente: 0.
- **Espaços externos em `cidade`:** 6 ocorrências.
- **Categoria inconsistente:** `acessórios` em 3 linhas; as outras categorias já estavam nas formas canônicas.
- **`forma_pagamento` vazia:** 4 linhas. Não havia vazios nas outras colunas.

## Tratamento aplicado na cópia

- Removida apenas uma ocorrência excedente de cada linha totalmente idêntica, mantendo a primeira.
- Retirados espaços no início e no fim dos valores de `cidade`.
- Categorias padronizadas para `Livros`, `Papelaria` e `Acessórios`, sem diferenciar maiúsculas de minúsculas.
- Pagamentos vazios preenchidos com `Não informado`.
- O original `vendas_papelaria.csv` foi preservado.

## Resumo após limpeza

- Categorias: Livros: 54; Papelaria: 61; Acessórios: 65.
- Formas de pagamento: Cartão: 52; Dinheiro: 56; Não informado: 4; Pix: 68.
- `quantidade`: mínimo 1, máximo 5; `preco_unitario`: mínimo 3.5, máximo 95.
- `valor_venda`: soma 20059.00, mínimo 3.50, máximo 475.00.

## Conclusões conferidas

- A cópia limpa contém 180 vendas distintas, totalizando 548 unidades vendidas e R$ 20.059,00 em valor de venda.
- O valor por categoria é: Acessórios R$ 10.517,00; Livros R$ 7.438,00; Papelaria R$ 2.104,00. Os subtotais somam R$ 20.059,00.
- O CSV original bruto soma R$ 20.066,00 porque ainda inclui as duas linhas duplicadas (V0010 e V0020). Após removê-las, o total coincide com a cópia limpa.
