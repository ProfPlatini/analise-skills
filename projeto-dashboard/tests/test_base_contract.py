"""Independent checks for the selected, already-cleaned CSV input."""
from __future__ import annotations

import hashlib
import unittest
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
CSV = ROOT / "papelaria_limpa.csv"
RAW_CSV = ROOT / "vendas_papelaria.csv"
EXPECTED_SOURCE_SHA256 = "78398CB3F0335DC68357CA2C7C7717B69CE1EE5107D788D93E6CC07B226FB776"
EXPECTED_RAW_SHA256 = "BF95B7609E30EB7E3E6A30CFC16E43D9FB5BDFC48A410E49148CCEB92E2494FF"
EXPECTED_COLUMNS = [
    "id_venda", "data", "cidade", "categoria", "produto", "quantidade",
    "preco_unitario", "forma_pagamento", "valor_venda",
]


class BaseContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.frame = pd.read_csv(CSV)

    def test_selected_source_is_preserved_byte_for_byte(self) -> None:
        digest = hashlib.sha256(CSV.read_bytes()).hexdigest().upper()
        self.assertEqual(digest, EXPECTED_SOURCE_SHA256)
        raw_digest = hashlib.sha256(RAW_CSV.read_bytes()).hexdigest().upper()
        self.assertEqual(raw_digest, EXPECTED_RAW_SHA256)

    def test_documented_cleaning_reconciles_raw_file_to_selected_base(self) -> None:
        raw = pd.read_csv(RAW_CSV, encoding="utf-8")
        clean = pd.read_csv(CSV, encoding="utf-8")
        self.assertEqual(raw.shape, (182, 8))
        self.assertEqual(clean.shape, (180, 9))
        self.assertEqual(int(raw.duplicated(keep="first").sum()), 2)
        duplicate_rows = raw.loc[raw["id_venda"].duplicated(keep=False)]
        self.assertEqual(set(duplicate_rows["id_venda"]), {"V0010", "V0020"})
        self.assertEqual(len(duplicate_rows), 4)
        # Every repeated ID is an exact duplicate; there are no conflicting sales.
        self.assertTrue(duplicate_rows.groupby("id_venda", sort=False).nunique(dropna=False).le(1).all().all())

        expected = raw.drop_duplicates(keep="first").copy()
        self.assertEqual(int((expected["cidade"] != expected["cidade"].str.strip()).sum()), 6)
        expected["cidade"] = expected["cidade"].str.strip()
        self.assertEqual(int((expected["categoria"] == "acessórios").sum()), 3)
        canonical = {"livros": "Livros", "papelaria": "Papelaria", "acessórios": "Acessórios"}
        expected["categoria"] = expected["categoria"].str.casefold().map(canonical)
        self.assertEqual(int(expected["forma_pagamento"].isna().sum()), 4)
        expected["forma_pagamento"] = expected["forma_pagamento"].fillna("Não informado")
        expected["valor_venda"] = expected["quantidade"] * expected["preco_unitario"]

        ordered = clean.columns.tolist()
        self.assertEqual(set(expected.columns), set(ordered))
        expected = expected[ordered].sort_values("id_venda").reset_index(drop=True)
        actual = clean[ordered].sort_values("id_venda").reset_index(drop=True)
        pd.testing.assert_frame_equal(expected, actual, check_dtype=False, check_exact=False, rtol=0, atol=1e-12)

    def test_schema_types_nulls_and_sale_grain(self) -> None:
        frame = self.frame
        self.assertEqual(frame.columns.tolist(), EXPECTED_COLUMNS)
        self.assertEqual(len(frame), 180)
        self.assertTrue(frame["id_venda"].is_unique, "id_venda deve identificar cada venda")
        self.assertEqual(int(frame.isna().sum().sum()), 0)
        self.assertTrue(pd.api.types.is_integer_dtype(frame["quantidade"]))
        self.assertTrue(pd.api.types.is_numeric_dtype(frame["preco_unitario"]))
        self.assertTrue(pd.api.types.is_numeric_dtype(frame["valor_venda"]))
        self.assertTrue(frame["data"].str.fullmatch(r"\d{4}-\d{2}-\d{2}").all())

    def test_independent_totals_and_grouping(self) -> None:
        frame = self.frame
        # Looping record-by-record avoids reusing a grouped pandas expression.
        total = sum(int(row.quantidade) * float(row.preco_unitario)
                    for row in frame.itertuples(index=False))
        units = sum(int(qty) for qty in frame["quantidade"].tolist())
        groups: dict[str, float] = {}
        for row in frame.itertuples(index=False):
            groups[row.categoria] = groups.get(row.categoria, 0.0) + (
                int(row.quantidade) * float(row.preco_unitario)
            )

        self.assertEqual(len(frame["id_venda"].unique()), 180)
        self.assertEqual(units, 548)
        self.assertAlmostEqual(total, 20059.00, places=2)
        self.assertAlmostEqual(sum(groups.values()), total, places=2)
        self.assertEqual({k: round(v, 2) for k, v in groups.items()}, {
            "Livros": 7438.00,
            "Acessórios": 10517.00,
            "Papelaria": 2104.00,
        })
        for row in frame.itertuples(index=False):
            self.assertAlmostEqual(float(row.valor_venda),
                                   int(row.quantidade) * float(row.preco_unitario), places=2)

    def test_small_known_example(self) -> None:
        # Fixture chosen independently from the sales CSV: two sales worth 7.50 and 10.00.
        sample = [(3, 2.50), (1, 10.00)]
        total = sum(quantity * price for quantity, price in sample)
        count = len(sample)
        self.assertEqual(total, 17.50)
        self.assertEqual(count, 2)
        self.assertEqual(total / count, 8.75)


if __name__ == "__main__":
    unittest.main(verbosity=2)
