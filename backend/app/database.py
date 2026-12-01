import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path

DB_PATH = Path(os.getenv("DATABASE_PATH", "/data/aitrol_pharmacy.db"))

MEDICINES = [
    (1, "MED-001", "Omeprazol 20 mg cápsulas", 0.18),
    (2, "MED-002", "Losartán 50 mg tabletas", 0.12),
    (3, "MED-003", "Metformina 850 mg tabletas", 0.10),
    (4, "MED-004", "Amoxicilina 500 mg cápsulas", 0.21),
    (5, "MED-005", "Atorvastatina 20 mg tabletas", 0.16),
    (6, "MED-006", "Paracetamol 500 mg tabletas", 0.05),
]


def connect() -> sqlite3.Connection:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DB_PATH, timeout=30)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    connection.execute("PRAGMA journal_mode = WAL")
    return connection


@contextmanager
def transaction():
    connection = connect()
    try:
        connection.execute("BEGIN IMMEDIATE")
        yield connection
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


def initialize_database() -> None:
    with connect() as db:
        db.executescript("""
        CREATE TABLE IF NOT EXISTS settings (
            key TEXT PRIMARY KEY,
            value TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS medicines (
            id INTEGER PRIMARY KEY,
            code TEXT NOT NULL UNIQUE,
            name TEXT NOT NULL,
            cost REAL NOT NULL
        );
        CREATE TABLE IF NOT EXISTS dispatches (
            id INTEGER PRIMARY KEY,
            patient TEXT NOT NULL,
            doctor TEXT NOT NULL,
            services TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            created_at TEXT NOT NULL,
            version INTEGER NOT NULL DEFAULT 1
        );
        CREATE TABLE IF NOT EXISTS dispatch_items (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            dispatch_id INTEGER NOT NULL REFERENCES dispatches(id),
            medicine_id INTEGER REFERENCES medicines(id),
            medication TEXT NOT NULL,
            prescribed REAL NOT NULL,
            dispensed REAL NOT NULL DEFAULT 0
        );
        CREATE TABLE IF NOT EXISTS stock (
            medicine_id INTEGER PRIMARY KEY REFERENCES medicines(id),
            quantity REAL NOT NULL DEFAULT 0 CHECK(quantity >= 0)
        );
        CREATE TABLE IF NOT EXISTS stock_movements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            medicine_id INTEGER NOT NULL REFERENCES medicines(id),
            dispatch_id INTEGER REFERENCES dispatches(id),
            quantity REAL NOT NULL,
            balance REAL NOT NULL,
            request_id TEXT UNIQUE,
            created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
        """)
        db.execute("INSERT OR IGNORE INTO settings(key, value) VALUES ('profit_margin', '15')")
        db.executemany("INSERT OR IGNORE INTO medicines(id, code, name, cost) VALUES (?, ?, ?, ?)", MEDICINES)
        if db.execute("SELECT COUNT(*) FROM dispatches").fetchone()[0] == 0:
            dispatches = [
                (1001, "Paciente de ejemplo 1", "Dra. Ana Torres", "Receta,Laboratorio", "pending", "2026-11-28T10:00:00-05:00"),
                (1002, "Paciente de ejemplo 2", "Dr. Carlos Paredes", "Receta,Imágenes", "partial", "2026-11-27T14:20:00-05:00"),
                (1003, "Paciente de ejemplo 3", "Dra. María Andrade", "Receta,Procedimientos", "complete", "2026-11-26T09:15:00-05:00"),
            ]
            db.executemany("INSERT INTO dispatches(id, patient, doctor, services, status, created_at) VALUES (?, ?, ?, ?, ?, ?)", dispatches)
            items = [
                (1001, 1, "Omeprazol 20 mg cápsulas", 10, 0),
                (1001, 6, "Paracetamol 500 mg tabletas", 12, 0),
                (1002, 2, "Losartán 50 mg tabletas", 30, 10),
                (1002, 5, "Atorvastatina 20 mg tabletas", 30, 30),
                (1003, 3, "Metformina 850 mg tabletas", 30, 30),
            ]
            db.executemany("INSERT INTO dispatch_items(dispatch_id, medicine_id, medication, prescribed, dispensed) VALUES (?, ?, ?, ?, ?)", items)
        if db.execute("SELECT COUNT(*) FROM stock").fetchone()[0] == 0:
            now = "2026-11-01T08:00:00-05:00"
            for medicine_id, *_ in MEDICINES:
                quantity = 80 + medicine_id * 15
                db.execute("INSERT INTO stock(medicine_id, quantity) VALUES (?, ?)", (medicine_id, quantity))
                db.execute(
                    "INSERT INTO stock_movements(medicine_id, quantity, balance, request_id, created_at) VALUES (?, ?, ?, ?, ?)",
                    (medicine_id, quantity, quantity, f"seed-{medicine_id}", now),
                )
