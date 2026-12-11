
import os
import psycopg2
import psycopg2.extras

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://bestbuy:bestbuy123@localhost:5432/bestbuydb"
)

app = FastAPI(title="Employees Service")

# Allowed order status changes
NEXT_STATUS = {
    "pending": "accepted",
    "accepted": "fulfilled"
}


class StatusUpdate(BaseModel):
    status: str


def db():
    return psycopg2.connect(
        DATABASE_URL,
        cursor_factory=psycopg2.extras.RealDictCursor
    )


@app.get("/health")
def health():
    return {"status": "healthy"}


# View orders
@app.get("/employee/orders")
def list_orders(status: str = None):
    connection = db()

    try:
        cursor = connection.cursor()

        if status:
            cursor.execute(
                "SELECT * FROM orders WHERE status = %s ORDER BY created_at DESC",
                (status,)
            )
        else:
            cursor.execute(
                "SELECT * FROM orders ORDER BY created_at DESC"
            )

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
@app.patch("/employee/orders/{order_id}/status")
def update_status(order_id: int, body: StatusUpdate):
    connection = db()

    try:
        cursor = connection.cursor()

        cursor.execute(
            "SELECT status FROM orders WHERE id = %s",
            (order_id,)
        )

        order = cursor.fetchone()

        if not order:
            raise HTTPException(404, "Order not found")

        current_status = order["status"]
        new_status = body.status

        if NEXT_STATUS.get(current_status) != new_status:
            raise HTTPException(
                400,
                f"Cannot change status from {current_status} to {new_status}"
            )

        cursor.execute(
            "UPDATE orders SET status = %s WHERE id = %s",
            (new_status, order_id)
        )

        connection.commit()

        return {"updated": True, "status": new_status}

    finally:
        connection.close()