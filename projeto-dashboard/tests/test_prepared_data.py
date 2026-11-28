"""Rebuild the static JSON and compare it independently with the selected CSV."""
from __future__ import annotations

import hashlib
import json
import subprocess
import sys
import unittest
from pathlib import Path

import pandas as pd


ROOT = Path(__file__).resolve().parents[2]
PROJECT = ROOT / "projeto-dashboard"
SOURCE = ROOT / "papelaria_limpa.csv"
PREPARER = PROJECT / "preparar_dados.py"
PREPARED = PROJECT / "site" / "dados" / "vendas.json"


class PreparedDataTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.source_hash = hashlib.sha256(SOURCE.read_bytes()).hexdigest().upper()
        result = subprocess.run(
            [sys.executable, str(PREPARER)], cwd=PROJECT,
            check=True, capture_output=True, text=True,
        )
        cls.preparer_output = result.stdout.strip()
        cls.frame = pd.read_csv(SOURCE, encoding="utf-8")
        cls.records = json.loads(PREPARED.read_text(encoding="utf-8"))

    def test_preparer_reports_output_and_source_stays_unchanged(self) -> None:
        self.assertIn("180", self.preparer_output)
        self.assertEqual(
            hashlib.sha256(SOURCE.read_bytes()).hexdigest().upper(), self.source_hash
        )

    def test_prepared_rows_match_csv_without_row_loss_or_changes(self) -> None:
        self.assertEqual(len(self.records), len(self.frame))
        self.assertEqual(list(self.records[0]), self.frame.columns.tolist())
        for source, prepared in zip(self.frame.to_dict(orient="records"), self.records):
            self.assertEqual(prepared["id_venda"], source["id_venda"])
            self.assertEqual(prepared["data"], source["data"])
            for column in ("cidade", "categoria", "produto", "forma_pagamento"):
                self.assertEqual(prepared[column], source[column])
            self.assertEqual(prepared["quantidade"], int(source["quantidade"]))
            self.assertAlmostEqual(prepared["preco_unitario"], source["preco_unitario"], places=2)
            self.assertAlmostEqual(prepared["valor_venda"], source["valor_venda"], places=2)
            self.assertAlmostEqual(
                prepared["valor_venda"],
                prepared["quantidade"] * prepared["preco_unitario"], places=2,
            )

    def test_json_types_nulls_and_distinct_sale_ids(self) -> None:
        self.assertTrue(all(isinstance(row["id_venda"], str) for row in self.records))
        self.assertTrue(all(isinstance(row["quantidade"], int) for row in self.records))
        self.assertTrue(all(isinstance(row["preco_unitario"], (int, float)) for row in self.records))
        self.assertTrue(all(isinstance(row["valor_venda"], (int, float)) for row in self.records))
        self.assertTrue(all(value is not None for row in self.records for value in row.values()))
        self.assertEqual(len({row["id_venda"] for row in self.records}), 180)


if __name__ == "__main__":
    unittest.main(verbosity=2)
