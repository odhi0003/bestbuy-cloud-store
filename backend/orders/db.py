
import os
import psycopg2
import psycopg2.extras

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://bestbuy:bestbuy123@localhost:5432/bestbuydb"
)


def conn():
    return psycopg2.connect(
        DATABASE_URL,
        cursor_factory=psycopg2.extras.RealDictCursor
    )


def init():
    connection = conn()

    try:
        cursor = connection.cursor()

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS orders (
                id SERIAL PRIMARY KEY,
                customer_name TEXT NOT NULL,
                customer_email TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'pending',
                total NUMERIC(10,2) NOT NULL,
                created_at TIMESTAMP DEFAULT NOW()
            )
        """)

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS items (
                id SERIAL PRIMARY KEY,
                order_id INT REFERENCES orders(id) ON DELETE CASCADE,
                product_id INT NOT NULL,
                product_name TEXT NOT NULL,
                qty INT NOT NULL CHECK (qty > 0),
                price NUMERIC(10,2) NOT NULL CHECK (price >= 0)
            )
        """)

        connection.commit()
        cursor.close()

    except Exception:
        connection.rollback()
        raise

    finally:
        connection.close()