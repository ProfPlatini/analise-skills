from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.ticker as mticker
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent
CSV_PATH = BASE_DIR / "papelaria_limpa.csv"


def format_brl(value):
    """Format a number as Brazilian reais, for example R$ 1.234,56."""
    integer, decimals = f"{value:,.2f}".split(".")
    return f"R$ {integer.replace(',', '.')},{decimals}"


def plot_totals(data, group_column, title, x_label, color, output_name):
    totals = (
        data.groupby(group_column, dropna=False)["valor_venda"]
        .sum()
        .sort_values(ascending=False)
    )

    fig, ax = plt.subplots(figsize=(9, 5.5))
    bars = ax.bar(totals.index.astype(str), totals.values, color=color, width=0.66)
    ax.set_title(title, fontsize=15, fontweight="bold", pad=14)
    ax.set_xlabel(x_label)
    ax.set_ylabel("Total vendido (R$)")
    ax.set_ylim(bottom=0, top=max(totals.values) * 1.18)
    ax.yaxis.set_major_formatter(
        mticker.FuncFormatter(lambda value, position: format_brl(value))
    )
    ax.set_axisbelow(True)
    ax.grid(axis="y", color="#D9E1E8", linewidth=0.8)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.bar_label(
        bars,
        labels=[format_brl(value) for value in totals.values],
        padding=4,
        fontsize=9,
    )
    fig.tight_layout()
    fig.savefig(BASE_DIR / output_name, dpi=160, bbox_inches="tight")
    plt.close(fig)


def main():
    data = pd.read_csv(CSV_PATH, encoding="utf-8-sig")
    data["valor_venda"] = pd.to_numeric(data["valor_venda"], errors="raise")

    plot_totals(
        data,
        "categoria",
        "Valor total vendido por categoria",
        "Categoria",
        "#4C72B0",
        "categorias.png",
    )
    plot_totals(
        data,
        "cidade",
        "Valor total vendido por cidade",
        "Cidade",
        "#DD8452",
        "cidades.png",
    )
    print("Gráficos salvos: categorias.png e cidades.png")


if __name__ == "__main__":
    main()
