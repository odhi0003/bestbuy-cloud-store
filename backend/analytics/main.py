
import os
import pandas as pd
import psycopg2
import psycopg2.extras

from fastapi import FastAPI

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://bestbuy:bestbuy123@localhost:5432/bestbuydb"
)

app = FastAPI(title="Analytics Service")


# Read data from the database
def query(sql):
    connection = psycopg2.connect(
        DATABASE_URL,
        cursor_factory=psycopg2.extras.RealDictCursor
    )

    try:
        cursor = connection.cursor()
        cursor.execute(sql)

        rows = cursor.fetchall()

        return pd.DataFrame([dict(row) for row in rows])

    finally:
        connection.close()


@app.get("/health")
def health():
    return {"status": "healthy"}


# Calculate business summary
@app.get("/analytics/summary")
def summary():
    df = query("SELECT total, status FROM orders")

    if df.empty:
        return {
            "orders": 0,
            "revenue": 0,
            "pending": 0,
            "fulfilled": 0
        }

    return {
        "orders": len(df),
        "revenue": round(float(df["total"].sum()), 2),
        "pending": int((df["status"] == "pending").sum()),
        "fulfilled": int((df["status"] == "fulfilled").sum())
    }


# Find best-selling products
@app.get("/analytics/products")
def products():
    df = query("SELECT product_name, qty, price FROM items")

    if df.empty:
        return []

    df["revenue"] = df["qty"] * df["price"]

    results = df.groupby("product_name").agg(
        units=("qty", "sum"),
        revenue=("revenue", "sum")
    ).reset_index()

    results = results.sort_values(
        "revenue",
        ascending=False
    )

    return results.to_dict(orient="records")