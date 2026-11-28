# Análise de vendas de papelaria

Análise de vendas entre janeiro e março de 2026. O projeto compara a base original com uma cópia tratada e apresenta o valor vendido por categoria e por cidade.

## Arquivos

- `vendas_papelaria.csv`: dados originais, preservados como recebidos.
- `papelaria_limpa.csv`: dados após remoção de duplicatas, padronização de categorias e cidades e preenchimento de pagamentos vazios. Inclui `valor_venda`, calculado como quantidade × preço unitário.
- `resumo.md`: perfil dos dados, tratamento aplicado e principais resultados.
- `verificacao.md`: conferência dos cálculos e dos gráficos.
- `graficos.py`: script que gera os gráficos usando a base limpa.
- `categorias.png` e `cidades.png`: gráficos gerados pelo script.

## Principais resultados

- 180 vendas distintas e 548 unidades vendidas após o tratamento.
- Valor total vendido: **R$ 20.059,00**.
- Maior valor por categoria: **Acessórios, R$ 10.517,00**.

Consulte [`resumo.md`](resumo.md) para os detalhes e subtotais.

## Como gerar os gráficos

Requer Python 3.9 ou posterior.

```bash
python -m pip install -r requirements.txt
python graficos.py
```

O script salva `categorias.png` e `cidades.png` na pasta do projeto.
