import os
import tempfile
import unittest
from pathlib import Path

database_file = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
database_file.close()
os.environ["DATABASE_PATH"] = database_file.name

from fastapi.testclient import TestClient
from app.main import app


class PharmacyApiTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)
        cls.client.__enter__()

    @classmethod
    def tearDownClass(cls):
        cls.client.__exit__(None, None, None)
        Path(database_file.name).unlink(missing_ok=True)

    def test_health_and_reports(self):
        self.assertEqual(self.client.get("/health").status_code, 200)
        response = self.client.get("/api/v1/pharmacy/indicators", params={"month": "2026-11"})
        self.assertEqual(response.status_code, 200)
        self.assertGreater(len(response.json()), 10)

    def test_stock_entry_is_idempotent(self):
        payload = {"medicine_id": 1, "quantity": 5, "request_id": "test-entry-0001"}
        first = self.client.post("/api/v1/pharmacy/stock", json=payload)
        second = self.client.post("/api/v1/pharmacy/stock", json=payload)
        self.assertEqual(first.status_code, 201)
        self.assertEqual(second.status_code, 201)
        stock = self.client.get("/api/v1/pharmacy/stock").json()["items"]
        self.assertEqual(next(item for item in stock if item["medicine_id"] == 1)["quantity"], 100)


if __name__ == "__main__":
    unittest.main()
