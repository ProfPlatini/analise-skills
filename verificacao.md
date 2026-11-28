# Verificação da análise da papelaria

## Avaliação geral: pronta para compartilhar

Conferi localmente `vendas_papelaria.csv`, `papelaria_limpa.csv`, `resumo.md` e `graficos.py`. Usei `.venv/Scripts/python.exe` para recalcular as métricas e reconciliar as linhas. Não consultei fontes externas.

## Cálculos conferidos

- **Vendas na base limpa:** 180 linhas e 180 `id_venda` distintos.
- **Quantidade vendida:** 548 unidades, pela soma da coluna `quantidade`.
- **Total vendido:** R$ 20.059,00, recalculado somando `quantidade × preco_unitario` nas 180 linhas. A soma de `valor_venda` também resulta em R$ 20.059,00; não encontrei divergências entre a coluna e a fórmula.
- **Base original antes da limpeza:** 182 linhas, com duas linhas excedentes de duplicatas exatas (IDs V0010 e V0020). A soma bruta é R$ 20.066,00. Remover as duplicatas reduz R$ 7,00 e deixa 180 vendas e R$ 20.059,00.
- **Reconciliação da cópia limpa:** as 180 linhas correspondem ao original após remoção das duplicatas, retirada de espaços externos em cidade, padronização de categoria e preenchimento de pagamento vazio. Não encontrei diferenças nessa comparação nem erros na fórmula de `valor_venda`.

## Subtotais por categoria

| Categoria | Vendas | Valor vendido |
|---|---:|---:|
| Acessórios | 65 | R$ 10.517,00 |
| Livros | 54 | R$ 7.438,00 |
| Papelaria | 61 | R$ 2.104,00 |
| **Total** | **180** | **R$ 20.059,00** |

A soma dos valores por categoria coincide com o total geral. Acessórios tem o maior valor vendido entre as categorias no período e na base limpa examinados.

## Código dos gráficos

Em `graficos.py`, `CSV_PATH` aponta para `papelaria_limpa.csv`. A função agrupa a coluna solicitada (`categoria` ou `cidade`) e soma `valor_venda`; portanto, os gráficos usam a base sem duplicatas, e a medida está reconciliada com quantidade vezes preço unitário. O eixo dos valores começa em zero e os rótulos são formatados em reais.

Também inspecionei visualmente `categorias.png` e `cidades.png`: títulos, eixos e rótulos monetários estão legíveis, e as barras partem de zero. Os valores exibidos por categoria coincidem com os subtotais recalculados.

## Conferência do resumo e escopo

Os totais e as contagens de categoria informados em `resumo.md` conferem. Acrescentei ao resumo o número de vendas, as unidades vendidas, os subtotais por categoria e a distinção entre o total bruto original e o total após deduplicação.

Esta verificação cobre os totais, as contagens de vendas, a reconciliação entre os CSVs, a soma por categoria, a escolha da base e da métrica no código e uma inspeção visual dos PNGs existentes. Não reexecutei `graficos.py`.
