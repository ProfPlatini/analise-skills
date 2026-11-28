# Painel de vendas da papelaria

Projeto estático com os dados de `../papelaria_limpa.csv`. A pasta publicável para hospedagem estática é `site/`.

## Preparar e abrir no Windows

No terminal do VS Code, na pasta `projeto-dashboard`:

```powershell
..\.venv\Scripts\python.exe preparar_dados.py
..\.venv\Scripts\python.exe -m unittest discover -s tests -v
node tests/browser_test.mjs
```

O teste de navegador usa o Edge instalado no computador, abre o site por HTTP e salva capturas em `tests/evidencias/`. Requer Node.js 26 e Microsoft Edge no caminho padrão. Se o Edge estiver instalado em outro local, defina a variável `EDGE_PATH` com o caminho completo antes de executar o teste.

Para abrir o painel manualmente por HTTP local:

```powershell
Set-Location site
..\..\.venv\Scripts\python.exe -m http.server 8000
```

Abra `http://localhost:8000` no navegador. Para interromper o servidor, pressione `Ctrl+C`. O CSV original e a cópia limpa não são modificados.

## Dados e definições

Cada linha representa uma venda, identificada por `id_venda`. A quantidade de vendas é a contagem distinta desses IDs. Valor vendido é a soma de `valor_venda` (quantidade × preço unitário); ticket médio é valor vendido dividido pela contagem de vendas. Esse valor não é lucro.

`preparar_dados.py` lê as nove colunas do CSV tratado, confere campos ausentes, IDs repetidos e a fórmula de `valor_venda`, e grava os registros em `site/dados/vendas.json`. Não elimina nem altera linhas. A limpeza de duplicatas, espaços, categorias e pagamentos vazios já foi feita na etapa anterior e está descrita em `../resumo.md`. Limitação: o painel cobre somente as vendas da base, no período de janeiro a março de 2026; não há custo para calcular lucro.
