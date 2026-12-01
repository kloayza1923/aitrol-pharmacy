import os
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

database_file = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
database_file.close()
os.environ["DATABASE_PATH"] = database_file.name
os.environ["SSO_SHARED_SECRET"] = "test-secret-that-is-longer-than-thirty-two-characters"

from fastapi.testclient import TestClient
from jose import jwt
from app.main import app


class PharmacyApiTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = TestClient(app)
        cls.client.__enter__()
        now = datetime.now(timezone.utc)
        assertion = jwt.encode({
            "iss": "aitrol-middelware", "aud": "aitrol-pharmacy", "sub": "test-user",
            "email": "pharmacy@example.com", "first_name": "Farmacia", "last_name": "Prueba",
            "iat": now, "exp": now + timedelta(minutes=1),
        }, os.environ["SSO_SHARED_SECRET"], algorithm="HS256")
        session = cls.client.post("/api/v1/auth/sso/exchange", json={"assertion": assertion})
        cls.headers = {"Authorization": f"Bearer {session.json()['access_token']}"}

    @classmethod
    def tearDownClass(cls):
        cls.client.__exit__(None, None, None)
        Path(database_file.name).unlink(missing_ok=True)

    def test_health_and_reports(self):
        self.assertEqual(self.client.get("/health").status_code, 200)
        response = self.client.get("/api/v1/pharmacy/indicators", params={"month": "2026-11"}, headers=self.headers)
        self.assertEqual(response.status_code, 200)
        self.assertGreater(len(response.json()), 10)

    def test_stock_entry_is_idempotent(self):
        payload = {"medicine_id": 1, "quantity": 5, "request_id": "test-entry-0001"}
        first = self.client.post("/api/v1/pharmacy/stock", json=payload, headers=self.headers)
        second = self.client.post("/api/v1/pharmacy/stock", json=payload, headers=self.headers)
        self.assertEqual(first.status_code, 201)
        self.assertEqual(second.status_code, 201)
        stock = self.client.get("/api/v1/pharmacy/stock", headers=self.headers).json()["items"]
        self.assertEqual(next(item for item in stock if item["medicine_id"] == 1)["quantity"], 100)


if __name__ == "__main__":
    unittest.main()
