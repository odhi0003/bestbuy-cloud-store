
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field, field_validator
from typing import List
from decimal import Decimal

from db import conn, init
from mq import publish

app = FastAPI(title="Orders Service")


@app.on_event("startup")
def startup():
    init()


# Order item information
class Item(BaseModel):
    product_id: int = Field(gt=0)
    product_name: str
    qty: int = Field(gt=0)
    price: float = Field(ge=0)


# Customer order information
class Order(BaseModel):
    customer_name: str
    customer_email: str
    items: List[Item]

    @field_validator("customer_name", "customer_email")
    @classmethod
    def validate_text(cls, value):
        value = value.strip()

        if not value:
            raise ValueError("Field cannot be empty")

        return value

    @field_validator("customer_email")
    @classmethod
    def validate_email(cls, value):
        if "@" not in value:
            raise ValueError("Invalid email address")

        return value

    @field_validator("items")
    @classmethod
    def validate_items(cls, value):
        if not value:
            raise ValueError("Order must contain at least one item")

        return value


class StatusUpdate(BaseModel):
    status: str


@app.get("/health")
def health():
    return {"status": "healthy"}


# Create a new order
@app.post("/orders", status_code=201)
def create_order(order: Order):
    total = sum(
        Decimal(str(item.price)) * item.qty
        for item in order.items
    )

    connection = conn()

    try:
        cursor = connection.cursor()

        cursor.execute("""
            INSERT INTO orders (customer_name, customer_email, total)
            VALUES (%s, %s, %s)
            RETURNING id, created_at
        """, (
            order.customer_name,
            order.customer_email,
            total
        ))

        saved_order = cursor.fetchone()

        for item in order.items:
            cursor.execute("""
                INSERT INTO items
                (order_id, product_id, product_name, qty, price)
                VALUES (%s, %s, %s, %s, %s)
            """, (
                saved_order["id"],
                item.product_id,
                item.product_name,
                item.qty,
                item.price
            ))

        connection.commit()

    except Exception:
        connection.rollback()
        raise HTTPException(500, "Could not create order")

    finally:
        connection.close()

    publish({
        "id": saved_order["id"],
        "total": float(total)
    })

    return {
        "id": saved_order["id"],
        "total": float(total)
    }


# Get all orders or orders belonging to one customer
@app.get("/orders")
def get_orders(email: str = None):
    connection = conn()

    try:
        cursor = connection.cursor()

        if email:
            cursor.execute("""
                SELECT * FROM orders
                WHERE customer_email = %s
                ORDER BY created_at DESC
            """, (email,))
        else:
            cursor.execute("""
                SELECT * FROM orders
                ORDER BY created_at DESC
            """)

        orders = cursor.fetchall()
        result = []

        for order in orders:
            cursor.execute(
                "SELECT * FROM items WHERE order_id = %s",
                (order["id"],)
            )

            result.append({
                **dict(order),
                "items": [dict(item) for item in cursor.fetchall()]
            })

        return result

    finally:
        connection.close()


# Update order status
@app.patch("/orders/{order_id}/status")
def update_status(order_id: int, body: StatusUpdate):

    if body.status not in ("accepted", "fulfilled"):
        raise HTTPException(400, "Invalid order status")

    connection = conn()

    try:
        cursor = connection.cursor()

        cursor.execute("""
            UPDATE orders
            SET status = %s
            WHERE id = %s
        """, (body.status, order_id))

        if cursor.rowcount == 0:
            raise HTTPException(404, "Order not found")

        connection.commit()

        return {"updated": True, "status": body.status}

    finally:
        connection.close()