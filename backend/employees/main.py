
import os
import json
import time
import threading

import psycopg2
import psycopg2.extras

from azure.servicebus import ServiceBusClient
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

DATABASE_URL = os.getenv("DATABASE_URL")
SERVICE_BUS_CONNECTION_STRING = os.getenv(
    "SERVICE_BUS_CONNECTION_STRING"
)
QUEUE_NAME = "orders"

app = FastAPI(title="Employees Service")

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


def consume_orders():
    if not SERVICE_BUS_CONNECTION_STRING:
        print("Service Bus connection string missing.")
        return

    while True:
        try:
            with ServiceBusClient.from_connection_string(
                SERVICE_BUS_CONNECTION_STRING
            ) as client:

                with client.get_queue_receiver(
                    queue_name=QUEUE_NAME,
                    max_wait_time=5
                ) as receiver:

                    for message in receiver:
                        try:
                            order = json.loads(str(message))
                            print(f"Received order: {order}")

                            receiver.complete_message(message)

                        except Exception as error:
                            print(f"Message processing error: {error}")
                            receiver.abandon_message(message)

        except Exception as error:
            print(f"Service Bus connection error: {error}")
            time.sleep(10)


@app.on_event("startup")
def start_consumer():
    threading.Thread(
        target=consume_orders,
        daemon=True
    ).start()


@app.get("/health")
def health():
    return {"status": "healthy"}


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
                "items": [
                    dict(item) for item in cursor.fetchall()
                ]
            })

        return result

    finally:
        connection.close()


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

        return {
            "updated": True,
            "status": new_status
        }

    finally:
        connection.close()
