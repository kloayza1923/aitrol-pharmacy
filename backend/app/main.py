import io
import json
import os
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from decimal import Decimal

from fastapi import FastAPI, HTTPException, Query, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from jose import JWTError, jwt
from pydantic import BaseModel, Field
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen.canvas import Canvas

from .database import connect, initialize_database, transaction
from .demo import MEDICATIONS, SPECIALTIES, cohorts, indicators, trend, validate_month


@asynccontextmanager
async def lifespan(_: FastAPI):
    initialize_database()
    yield


app = FastAPI(
    title="AITROL Pharmacy API",
    version="1.0.0",
    description="Servicio independiente para operación e inteligencia farmacéutica.",
    lifespan=lifespan,
)
allowed_origins = [origin.strip() for origin in os.getenv(
    "CORS_ORIGINS", "https://farmacia.aitrol.app,http://localhost:5173",
).split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["*"],
)

SSO_SECRET = os.getenv("SSO_SHARED_SECRET", "change-me-with-at-least-32-random-characters")


@app.middleware("http")
async def require_pharmacy_session(request, call_next):
    if request.url.path.startswith("/api/v1/") and request.url.path != "/api/v1/auth/sso/exchange":
        authorization = request.headers.get("Authorization", "")
        if not authorization.startswith("Bearer "):
            return Response(content='{"detail":"Sesión requerida"}', status_code=401, media_type="application/json")
        try:
            jwt.decode(
                authorization.removeprefix("Bearer ").strip(),
                SSO_SECRET,
                algorithms=["HS256"],
                audience="aitrol-pharmacy-api",
                issuer="aitrol-pharmacy",
            )
        except JWTError:
            return Response(content='{"detail":"Sesión inválida"}', status_code=401, media_type="application/json")
    return await call_next(request)


class ProfileUpdate(BaseModel):
    porcentaje_ganancia: Decimal = Field(ge=0, le=100, decimal_places=2)


class SsoAssertion(BaseModel):
    assertion: str = Field(min_length=20)


class StockEntry(BaseModel):
    medicine_id: int
    quantity: Decimal = Field(gt=0, le=99_999_999)
    request_id: str = Field(min_length=8, max_length=100)


class DispenseItem(BaseModel):
    item_id: int
    medicine_id: int
    quantity: Decimal = Field(gt=0)


class DispenseRequest(BaseModel):
    version: int = Field(ge=1)
    items: list[DispenseItem] = []
    close: bool = False


def page(items: list, offset: int) -> dict:
    return {"items": items[offset:offset + 30], "has_more": offset + 30 < len(items)}


def dispatch_row(db, dispatch_id: int) -> dict:
    dispatch = db.execute("SELECT * FROM dispatches WHERE id = ?", (dispatch_id,)).fetchone()
    if not dispatch:
        raise HTTPException(404, "Receta no encontrada")
    items = db.execute(
        "SELECT id, medicine_id, medication, prescribed, dispensed FROM dispatch_items WHERE dispatch_id = ? ORDER BY id",
        (dispatch_id,),
    ).fetchall()
    return {
        "id": dispatch["id"], "version": dispatch["version"], "created_at": dispatch["created_at"],
        "patient": dispatch["patient"], "doctor": dispatch["doctor"],
        "services": dispatch["services"].split(","), "status": dispatch["status"],
        "items": [{
            "item_id": item["id"], "medicine_id": item["medicine_id"], "medication": item["medication"],
            "prescribed": item["prescribed"], "dispensed": item["dispensed"],
            "pending": max(0, item["prescribed"] - item["dispensed"]),
        } for item in items],
    }


@app.get("/health")
def health():
    return {"status": "ok", "service": "aitrol-pharmacy"}


@app.post("/api/v1/auth/sso/exchange")
def exchange_sso(payload: SsoAssertion):
    try:
        identity = jwt.decode(
            payload.assertion,
            SSO_SECRET,
            algorithms=["HS256"],
            audience="aitrol-pharmacy",
            issuer="aitrol-middelware",
        )
    except JWTError as error:
        raise HTTPException(401, "Aserción SSO inválida") from error
    now = datetime.now(timezone.utc)
    expires_in = 8 * 60 * 60
    access_token = jwt.encode({
        "iss": "aitrol-pharmacy", "aud": "aitrol-pharmacy-api", "sub": identity["sub"],
        "email": identity["email"], "first_name": identity.get("first_name"),
        "last_name": identity.get("last_name"), "iat": now, "exp": now + timedelta(seconds=expires_in),
    }, SSO_SECRET, algorithm="HS256")
    return {
        "access_token": access_token,
        "expires_in": expires_in,
        "user": {
            "email": identity["email"], "first_name": identity.get("first_name"),
            "last_name": identity.get("last_name"),
        },
    }


@app.get("/api/v1/pharmacy/profile")
def get_profile():
    with connect() as db:
        value = db.execute("SELECT value FROM settings WHERE key = 'profit_margin'").fetchone()[0]
    return {"porcentaje_ganancia": float(value)}


@app.patch("/api/v1/pharmacy/profile")
def update_profile(payload: ProfileUpdate):
    value = str(payload.porcentaje_ganancia)
    with connect() as db:
        db.execute("UPDATE settings SET value = ? WHERE key = 'profit_margin'", (value,))
    return {"porcentaje_ganancia": float(value)}


@app.get("/api/v1/pharmacy/indicators")
def report_indicators(response: Response, month: str = Query(pattern=r"^\d{4}-(0[1-9]|1[0-2])$")):
    try:
        validate_month(month)
    except ValueError as error:
        raise HTTPException(422, str(error)) from error
    response.headers["Cache-Control"] = "no-store"
    return indicators()


@app.get("/api/v1/pharmacy/prescriptions")
def report_prescriptions(response: Response, month: str = Query(pattern=r"^\d{4}-(0[1-9]|1[0-2])$")):
    try:
        validate_month(month)
    except ValueError as error:
        raise HTTPException(422, str(error)) from error
    response.headers["Cache-Control"] = "no-store"
    return cohorts()


@app.get("/api/v1/pharmacy/service-trend")
def service_trend(month: str, service: str | None = None, medication: str | None = None):
    try:
        validate_month(month)
    except ValueError as error:
        raise HTTPException(422, str(error)) from error
    return trend(month, (len(service or "") + len(medication or "")) % 8)


@app.get("/api/v1/pharmacy/specialty-trend")
def specialty_trend(month: str, specialty: str | None = None, medication: str | None = None):
    try:
        validate_month(month)
    except ValueError as error:
        raise HTTPException(422, str(error)) from error
    return trend(month, (len(specialty or "") + len(medication or "")) % 10)


@app.get("/api/v1/pharmacy/specialty-profit")
def specialty_profit(year: int = Query(ge=2000, le=9999), month: int | None = Query(None, ge=1, le=12), medication: str | None = None):
    if year > datetime.now().year:
        raise HTTPException(422, "Selecciona un período válido")
    modifier = (len(medication or "") % 7) / 10
    return [{
        "specialty": specialty, "frequency": 55 + index * 14, "priced_frequency": 55 + index * 14,
        "demo_cost_frequency": 55 + index * 14, "value": round(520 + index * 145 + modifier, 2),
        "profit": round(118 + index * 31 + modifier, 2),
    } for index, specialty in enumerate(SPECIALTIES)]


@app.get("/api/v1/medicines")
def list_medicines(search: str = "", page_size: int = Query(25, ge=1, le=100)):
    query = f"%{search.strip().lower()}%"
    with connect() as db:
        rows = db.execute(
            "SELECT id, code, name, cost FROM medicines WHERE lower(name) LIKE ? OR lower(code) LIKE ? ORDER BY name LIMIT ?",
            (query, query, page_size),
        ).fetchall()
    return {"items": [dict(row) for row in rows], "total": len(rows)}


@app.get("/api/v1/pharmacy/dispatches")
def list_dispatches(status: str = "all", search: str = "", offset: int = Query(0, ge=0)):
    with connect() as db:
        ids = db.execute("SELECT id FROM dispatches ORDER BY created_at DESC, id DESC").fetchall()
        rows = [dispatch_row(db, row["id"]) for row in ids]
    query = search.strip().lower()
    filtered = [row for row in rows if (
        status == "all" or row["status"] == status or (status == "differences" and row["status"] == "incomplete")
    ) and (not query or query == str(row["id"]) or query in row["patient"].lower())]
    return page(filtered, offset)


@app.get("/api/v1/pharmacy/dispatches/{dispatch_id}/pdf")
def dispatch_pdf(dispatch_id: int):
    with connect() as db:
        row = dispatch_row(db, dispatch_id)
    buffer = io.BytesIO()
    document = Canvas(buffer, pagesize=A4)
    document.setTitle(f"Receta {dispatch_id}")
    document.setFont("Helvetica-Bold", 17)
    document.drawString(50, 790, "AITROL Pharmacy")
    document.setFont("Helvetica", 11)
    y = 755
    for line in [f"Receta #{dispatch_id}", f"Paciente: {row['patient']}", f"Médico: {row['doctor']}", ""]:
        document.drawString(50, y, line)
        y -= 20
    for item in row["items"]:
        document.drawString(50, y, f"{item['medication']} - cantidad prescrita: {item['prescribed']:g}")
        y -= 18
    document.save()
    buffer.seek(0)
    return StreamingResponse(buffer, media_type="application/pdf", headers={
        "Content-Disposition": f'attachment; filename="receta-{dispatch_id}.pdf"',
    })


@app.post("/api/v1/pharmacy/dispatches/{dispatch_id}/dispense")
def dispense(dispatch_id: int, payload: DispenseRequest):
    with transaction() as db:
        dispatch = db.execute("SELECT * FROM dispatches WHERE id = ?", (dispatch_id,)).fetchone()
        if not dispatch:
            raise HTTPException(404, "Receta no encontrada")
        if dispatch["version"] != payload.version:
            raise HTTPException(409, "La receta cambió; actualiza antes de continuar")
        if dispatch["status"] not in {"pending", "partial"}:
            raise HTTPException(409, "La receta ya está cerrada")
        for requested in payload.items:
            item = db.execute(
                "SELECT * FROM dispatch_items WHERE id = ? AND dispatch_id = ?", (requested.item_id, dispatch_id),
            ).fetchone()
            if not item:
                raise HTTPException(422, "Medicamento inválido")
            quantity = float(requested.quantity)
            pending = item["prescribed"] - item["dispensed"]
            if quantity > pending:
                raise HTTPException(422, f"La cantidad de {item['medication']} supera lo pendiente")
            stock = db.execute("SELECT quantity FROM stock WHERE medicine_id = ?", (requested.medicine_id,)).fetchone()
            if not stock or stock["quantity"] < quantity:
                raise HTTPException(409, f"Existencia insuficiente para {item['medication']}")
            balance = stock["quantity"] - quantity
            db.execute("UPDATE stock SET quantity = ? WHERE medicine_id = ?", (balance, requested.medicine_id))
            db.execute("UPDATE dispatch_items SET medicine_id = ?, dispensed = dispensed + ? WHERE id = ?", (requested.medicine_id, quantity, item["id"]))
            db.execute(
                "INSERT INTO stock_movements(medicine_id, dispatch_id, quantity, balance, created_at) VALUES (?, ?, ?, ?, ?)",
                (requested.medicine_id, dispatch_id, -quantity, balance, datetime.now(timezone.utc).isoformat()),
            )
        remaining = db.execute(
            "SELECT COUNT(*) FROM dispatch_items WHERE dispatch_id = ? AND dispensed < prescribed", (dispatch_id,),
        ).fetchone()[0]
        status = "incomplete" if payload.close and remaining else "complete" if not remaining else "partial"
        db.execute("UPDATE dispatches SET status = ?, version = version + 1 WHERE id = ?", (status, dispatch_id))
        return dispatch_row(db, dispatch_id)


@app.get("/api/v1/pharmacy/stock")
def stock(search: str = "", offset: int = Query(0, ge=0), demo: bool = False):
    del demo
    query = f"%{search.strip().lower()}%"
    with connect() as db:
        rows = db.execute("""
            SELECT m.id AS medicine_id, m.name, m.code, COALESCE(s.quantity, 0) AS quantity
            FROM medicines m LEFT JOIN stock s ON s.medicine_id = m.id
            WHERE lower(m.name) LIKE ? OR lower(m.code) LIKE ? ORDER BY m.name
        """, (query, query)).fetchall()
    return page([dict(row) for row in rows], offset)


@app.post("/api/v1/pharmacy/stock", status_code=201)
def add_stock(payload: StockEntry):
    with transaction() as db:
        existing = db.execute("SELECT * FROM stock_movements WHERE request_id = ?", (payload.request_id,)).fetchone()
        if existing:
            return dict(existing)
        medicine = db.execute("SELECT id FROM medicines WHERE id = ?", (payload.medicine_id,)).fetchone()
        if not medicine:
            raise HTTPException(404, "Medicamento no encontrado")
        current = db.execute("SELECT quantity FROM stock WHERE medicine_id = ?", (payload.medicine_id,)).fetchone()
        balance = (current["quantity"] if current else 0) + float(payload.quantity)
        db.execute(
            "INSERT INTO stock(medicine_id, quantity) VALUES (?, ?) ON CONFLICT(medicine_id) DO UPDATE SET quantity = excluded.quantity",
            (payload.medicine_id, balance),
        )
        cursor = db.execute(
            "INSERT INTO stock_movements(medicine_id, quantity, balance, request_id, created_at) VALUES (?, ?, ?, ?, ?)",
            (payload.medicine_id, float(payload.quantity), balance, payload.request_id, datetime.now(timezone.utc).isoformat()),
        )
        return {"id": cursor.lastrowid, "medicine_id": payload.medicine_id, "quantity": float(payload.quantity), "balance": balance}


@app.get("/api/v1/pharmacy/stock/{medicine_id}/movements")
def stock_movements(medicine_id: int, offset: int = Query(0, ge=0)):
    with connect() as db:
        rows = db.execute(
            "SELECT id, dispatch_id AS prescription_id, quantity, balance, created_at FROM stock_movements WHERE medicine_id = ? ORDER BY id DESC",
            (medicine_id,),
        ).fetchall()
    return page([dict(row) for row in rows], offset)
