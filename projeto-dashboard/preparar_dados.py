"""Prepara o arquivo estático do dashboard a partir de papelaria_limpa.csv.

Uma linha representa uma venda identificada por id_venda. O script preserva
as linhas recebidas e verifica se valor_venda corresponde a quantidade vezes
preco_unitario antes de publicar os registros como JSON.
"""

from __future__ import annotations

import json
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT.parent / "papelaria_limpa.csv"
DESTINATION = ROOT / "site" / "dados" / "vendas.json"
REQUIRED = {
    "id_venda",
    "data",
    "cidade",
    "categoria",
    "produto",
    "quantidade",
    "preco_unitario",
    "forma_pagamento",
    "valor_venda",
}


def main() -> None:
    if not SOURCE.exists():
        raise FileNotFoundError(f"CSV de origem não encontrado: {SOURCE}")

    df = pd.read_csv(SOURCE, encoding="utf-8")
    missing = REQUIRED.difference(df.columns)
    if missing:
        raise ValueError(f"Colunas obrigatórias ausentes: {', '.join(sorted(missing))}")
    if df.empty:
        raise ValueError("O CSV não contém vendas.")
    if df[list(REQUIRED)].isna().any().any():
        null_columns = df[list(REQUIRED)].columns[df[list(REQUIRED)].isna().any()].tolist()
        raise ValueError(f"Valores ausentes em colunas usadas: {', '.join(null_columns)}")
    if df["id_venda"].duplicated().any():
        repeated = df.loc[df["id_venda"].duplicated(keep=False), "id_venda"].tolist()
        raise ValueError(f"id_venda deve ser único; repetidos: {', '.join(repeated)}")

    df["data"] = pd.to_datetime(df["data"], format="%Y-%m-%d", errors="raise")
    df["quantidade"] = pd.to_numeric(df["quantidade"], errors="raise").astype("int64")
    for column in ("preco_unitario", "valor_venda"):
        df[column] = pd.to_numeric(df[column], errors="raise")

    calculated = df["quantidade"] * df["preco_unitario"]
    if not (calculated.round(2) == df["valor_venda"].round(2)).all():
        raise ValueError("valor_venda diverge de quantidade × preco_unitario.")

    # ISO dates and native numbers make the file usable by a static browser site.
    records = df.copy()
    records["data"] = records["data"].dt.strftime("%Y-%m-%d")
    records["preco_unitario"] = records["preco_unitario"].round(2)
    records["valor_venda"] = records["valor_venda"].round(2)

    DESTINATION.parent.mkdir(parents=True, exist_ok=True)
    DESTINATION.write_text(
        json.dumps(records.to_dict(orient="records"), ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    total = df["valor_venda"].sum()
    print(f"Dados preparados: {len(df)} vendas; R$ {total:,.2f}; arquivo: {DESTINATION}")


if __name__ == "__main__":
    main()
