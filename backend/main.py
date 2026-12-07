from contextlib import asynccontextmanager
import os
from datetime import date, timedelta
from typing import Optional

from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from database import initialize_database, get_connection
from parser import parse_credit_message
from reminders import generate_reminders
from ledger import (
    create_customer,
    add_credit,
    add_payment,
    get_customer_balance,
    list_customers,
    get_overdue_entries,
    get_summary,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    initialize_database()
    yield


app = FastAPI(
    title="UdhaarBook API",
    description="AI-powered digital credit ledger for Indian small businesses",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5174,http://127.0.0.1:5174,http://localhost:5173,http://127.0.0.1:5173"
        ).split(",")
        if origin.strip()
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ParseRequest(BaseModel):
    message: str = Field(min_length=1)


class CustomerCreate(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    phone: Optional[str] = None


class CreditCreate(BaseModel):
    customer_id: int
    items: str = Field(min_length=1)
    amount: float = Field(gt=0)
    due_date: Optional[str] = None
    notes: Optional[str] = None


class PaymentCreate(BaseModel):
    amount: float = Field(gt=0)
    notes: Optional[str] = None


class CustomerUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=100)
    phone: Optional[str] = None


@app.get("/")
def root():
    return {
        "message": "Welcome to UdhaarBook API",
        "status": "running"
    }


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "application": "UdhaarBook"
    }


@app.post("/api/customers")
def create_customer_api(
    data: CustomerCreate,
    shop_id: str = Header(default="demo-shop-001", alias="X-Shop-Id")
):
    try:
        return create_customer(shop_id, data.name, data.phone)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


@app.get("/api/customers")
def customers_api(
    shop_id: str = Header(default="demo-shop-001", alias="X-Shop-Id")
):
    return list_customers(shop_id)


@app.get("/api/summary")
def summary_api(
    shop_id: str = Header(default="demo-shop-001", alias="X-Shop-Id")
):
    return get_summary(shop_id)


@app.get("/api/overdue")
def overdue_api(
    shop_id: str = Header(default="demo-shop-001", alias="X-Shop-Id")
):
    entries = get_overdue_entries(shop_id)
    return {
        "count": len(entries),
        "total_overdue": round(
            sum(float(entry["remaining_amount"]) for entry in entries), 2
        ),
        "entries": entries
    }


@app.post("/api/parse")
def parse_api(data: ParseRequest):
    try:
        return parse_credit_message(data.message)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


@app.post("/api/entries")
def add_credit_api(
    data: CreditCreate,
    shop_id: str = Header(default="demo-shop-001", alias="X-Shop-Id")
):
    try:
        return add_credit(
            shop_id,
            data.customer_id,
            data.items,
            data.amount,
            data.due_date,
            data.notes
        )
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error))


@app.get("/api/customers/{customer_id}")
def customer_detail_api(
    customer_id: int,
    shop_id: str = Header(default="demo-shop-001", alias="X-Shop-Id")
):
    try:
        balance = get_customer_balance(shop_id, customer_id)

        with get_connection() as connection:
            entries = connection.execute(
                """
                SELECT id, items, amount, remaining_amount,
                       due_date, notes, created_at
                FROM credit_entries
                WHERE shop_id = ? AND customer_id = ?
                ORDER BY created_at DESC, id DESC
                """,
                (shop_id, customer_id)
            ).fetchall()

            payments = connection.execute(
                """
                SELECT id, amount, notes, created_at
                FROM payments
                WHERE shop_id = ? AND customer_id = ?
                ORDER BY created_at DESC, id DESC
                """,
                (shop_id, customer_id)
            ).fetchall()

        return {
            **balance,
            "entries": [dict(entry) for entry in entries],
            "payments": [dict(payment) for payment in payments]
        }

    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error))


@app.patch("/api/customers/{customer_id}")
def update_customer_api(
    customer_id: int,
    data: CustomerUpdate,
    shop_id: str = Header(default="demo-shop-001", alias="X-Shop-Id")
):
    updates = data.model_dump(exclude_unset=True)

    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")

    with get_connection() as connection:
        customer = connection.execute(
            "SELECT id FROM customers WHERE id = ? AND shop_id = ?",
            (customer_id, shop_id)
        ).fetchone()

        if not customer:
            raise HTTPException(status_code=404, detail="Customer not found")

        if "name" in updates:
            updates["name"] = updates["name"].strip()
            if not updates["name"]:
                raise HTTPException(status_code=400, detail="Name cannot be empty")

        fields = ", ".join(f"{key} = ?" for key in updates)
        values = list(updates.values()) + [customer_id, shop_id]

        try:
            connection.execute(
                f"UPDATE customers SET {fields} WHERE id = ? AND shop_id = ?",
                values
            )
        except Exception:
            raise HTTPException(
                status_code=400,
                detail="Customer update failed. Check for duplicate names."
            )

        updated = connection.execute(
            "SELECT * FROM customers WHERE id = ? AND shop_id = ?",
            (customer_id, shop_id)
        ).fetchone()

        return dict(updated)


@app.post("/api/customers/{customer_id}/payment")
def payment_api(
    customer_id: int,
    data: PaymentCreate,
    shop_id: str = Header(default="demo-shop-001", alias="X-Shop-Id")
):
    try:
        return add_payment(
            shop_id,
            customer_id,
            data.amount,
            data.notes
        )
    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error))


@app.post("/api/customers/{customer_id}/reminder")
def reminder_api(
    customer_id: int,
    shop_id: str = Header(default="demo-shop-001", alias="X-Shop-Id")
):
    with get_connection() as connection:
        customer = connection.execute(
            "SELECT name FROM customers WHERE id = ? AND shop_id = ?",
            (customer_id, shop_id)
        ).fetchone()

    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    balance = get_customer_balance(shop_id, customer_id)
    amount = balance["outstanding_balance"]

    if amount <= 0:
        raise HTTPException(
            status_code=400,
            detail="No outstanding balance for this customer"
        )

    return {
        "customer_id": customer_id,
        "customer_name": customer["name"],
        "amount": amount,
        "reminders": generate_reminders(customer["name"], amount)
    }


@app.post("/api/demo/seed")
def seed_demo_api(
    shop_id: str = Header(default="demo-shop-001", alias="X-Shop-Id")
):
    marker = "udhaarbook-demo-seed-v1"
    today = date.today()

    demo_data = [
        (
            "Ramesh",
            "9876543210",
            "Rice and cooking oil",
            340,
            (today - timedelta(days=1)).isoformat()
        ),
        (
            "Priya",
            "9876543211",
            "Monthly groceries",
            1250,
            (today + timedelta(days=3)).isoformat()
        ),
        (
            "Kumar",
            "9876543212",
            "Rice and lentils",
            680,
            (today + timedelta(days=7)).isoformat()
        )
    ]

    with get_connection() as connection:
        existing = connection.execute(
            """
            SELECT id FROM credit_entries
            WHERE shop_id = ? AND notes = ?
            """,
            (shop_id, marker)
        ).fetchone()

        if existing:
            return {
                "status": "already_seeded",
                "message": "Demo data already exists. No duplicates created.",
                "summary": get_summary(shop_id)
            }

        for name, phone, items, amount, due_date in demo_data:
            customer = connection.execute(
                """
                SELECT id FROM customers
                WHERE shop_id = ? AND name = ?
                """,
                (shop_id, name)
            ).fetchone()

            if customer:
                customer_id = customer["id"]
            else:
                customer = connection.execute(
                    """
                    INSERT INTO customers (shop_id, name, phone)
                    VALUES (?, ?, ?)
                    RETURNING id
                    """,
                    (shop_id, name, phone)
                ).fetchone()
                customer_id = customer["id"]

            connection.execute(
                """
                INSERT INTO credit_entries
                (shop_id, customer_id, items, amount,
                 remaining_amount, due_date, notes)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    shop_id,
                    customer_id,
                    items,
                    amount,
                    amount,
                    due_date,
                    marker
                )
            )

    return {
        "status": "seeded",
        "message": "Demo shop data created successfully.",
        "customers": list_customers(shop_id),
        "summary": get_summary(shop_id)
    }
