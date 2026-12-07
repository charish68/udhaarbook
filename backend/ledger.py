from database import get_connection


def create_customer(shop_id, name, phone=None):
    name = name.strip()

    if not name:
        raise ValueError("Customer name cannot be empty")

    with get_connection() as connection:
        existing = connection.execute(
            "SELECT * FROM customers WHERE shop_id = ? AND name = ?",
            (shop_id, name)
        ).fetchone()

        if existing:
            return dict(existing)

        customer = connection.execute(
            """
            INSERT INTO customers (shop_id, name, phone)
            VALUES (?, ?, ?)
            RETURNING id
            """,
            (shop_id, name, phone)
        ).fetchone()

        return dict(connection.execute(
            "SELECT * FROM customers WHERE id = ?",
            (customer["id"],)
        ).fetchone())


def get_customer_balance(shop_id, customer_id):
    with get_connection() as connection:
        customer = connection.execute(
            """
            SELECT id, name, advance_balance
            FROM customers
            WHERE id = ? AND shop_id = ?
            """,
            (customer_id, shop_id)
        ).fetchone()

        if not customer:
            raise ValueError("Customer not found")

        outstanding = connection.execute(
            """
            SELECT COALESCE(SUM(remaining_amount), 0) AS total
            FROM credit_entries
            WHERE customer_id = ? AND shop_id = ?
            """,
            (customer_id, shop_id)
        ).fetchone()["total"]

        return {
            "customer_id": customer_id,
            "customer_name": customer["name"],
            "outstanding_balance": round(outstanding, 2),
            "advance_balance": round(customer["advance_balance"], 2),
            "net_balance": round(outstanding - customer["advance_balance"], 2)
        }


def add_credit(shop_id, customer_id, items, amount, due_date=None, notes=None):
    if amount <= 0:
        raise ValueError("Credit amount must be greater than zero")

    with get_connection() as connection:
        customer = connection.execute(
            """
            SELECT id, advance_balance
            FROM customers
            WHERE id = ? AND shop_id = ?
            """,
            (customer_id, shop_id)
        ).fetchone()

        if not customer:
            raise ValueError("Customer not found")

        available_advance = float(customer["advance_balance"])
        advance_used = min(available_advance, float(amount))
        remaining_amount = round(float(amount) - advance_used, 2)
        updated_advance = round(available_advance - advance_used, 2)

        entry = connection.execute(
            """
            INSERT INTO credit_entries
            (shop_id, customer_id, items, amount, remaining_amount, due_date, notes)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            RETURNING id
            """,
            (
                shop_id, customer_id, items, amount,
                remaining_amount, due_date, notes
            )
        ).fetchone()

        connection.execute(
            """
            UPDATE customers
            SET advance_balance = ?
            WHERE id = ? AND shop_id = ?
            """,
            (updated_advance, customer_id, shop_id)
        )

        return {
            "entry_id": entry["id"],
            "customer_id": customer_id,
            "items": items,
            "amount": float(amount),
            "advance_applied": advance_used,
            "remaining_amount": remaining_amount,
            "due_date": due_date
        }


def list_customers(shop_id):
    with get_connection() as connection:
        customers = connection.execute(
            """
            SELECT id, name, phone, advance_balance, created_at
            FROM customers
            WHERE shop_id = ?
            ORDER BY name
            """,
            (shop_id,)
        ).fetchall()

        result = []

        for customer in customers:
            balance = get_customer_balance(shop_id, customer["id"])
            result.append({
                **dict(customer),
                **balance
            })

        return result


def add_payment(shop_id, customer_id, amount, notes=None):
    if amount <= 0:
        raise ValueError("Payment amount must be greater than zero")

    with get_connection() as connection:
        customer = connection.execute(
            """
            SELECT id, advance_balance
            FROM customers
            WHERE id = ? AND shop_id = ?
            """,
            (customer_id, shop_id)
        ).fetchone()

        if not customer:
            raise ValueError("Customer not found")

        payment = connection.execute(
            """
            INSERT INTO payments (shop_id, customer_id, amount, notes)
            VALUES (?, ?, ?, ?)
            RETURNING id
            """,
            (shop_id, customer_id, amount, notes)
        ).fetchone()

        payment_id = payment["id"]
        remaining_payment = float(amount)
        allocations = []

        entries = connection.execute(
            """
            SELECT id, remaining_amount
            FROM credit_entries
            WHERE shop_id = ?
              AND customer_id = ?
              AND remaining_amount > 0
            ORDER BY created_at ASC, id ASC
            """,
            (shop_id, customer_id)
        ).fetchall()

        for entry in entries:
            if remaining_payment <= 0:
                break

            outstanding = float(entry["remaining_amount"])
            allocated = min(remaining_payment, outstanding)

            connection.execute(
                """
                UPDATE credit_entries
                SET remaining_amount = remaining_amount - ?
                WHERE id = ? AND shop_id = ?
                """,
                (allocated, entry["id"], shop_id)
            )

            connection.execute(
                """
                INSERT INTO payment_allocations
                (payment_id, credit_entry_id, amount)
                VALUES (?, ?, ?)
                """,
                (payment_id, entry["id"], allocated)
            )

            allocations.append({
                "credit_entry_id": entry["id"],
                "allocated_amount": round(allocated, 2)
            })

            remaining_payment = round(remaining_payment - allocated, 2)

        if remaining_payment > 0:
            connection.execute(
                """
                UPDATE customers
                SET advance_balance = advance_balance + ?
                WHERE id = ? AND shop_id = ?
                """,
                (remaining_payment, customer_id, shop_id)
            )

        return {
            "payment_id": payment_id,
            "customer_id": customer_id,
            "payment_amount": round(float(amount), 2),
            "allocations": allocations,
            "advance_added": round(remaining_payment, 2)
        }


def get_overdue_entries(shop_id, today=None):
    from datetime import date

    today = today or date.today().isoformat()

    with get_connection() as connection:
        entries = connection.execute(
            """
            SELECT
                e.id AS entry_id,
                e.customer_id,
                c.name AS customer_name,
                c.phone,
                e.items,
                e.amount,
                e.remaining_amount,
                e.due_date
            FROM credit_entries e
            JOIN customers c
                ON c.id = e.customer_id
                AND c.shop_id = e.shop_id
            WHERE e.shop_id = ?
              AND e.remaining_amount > 0
              AND e.due_date IS NOT NULL
              AND e.due_date < ?
            ORDER BY e.due_date ASC, e.id ASC
            """,
            (shop_id, today)
        ).fetchall()

        return [dict(entry) for entry in entries]


def get_summary(shop_id, today=None):
    with get_connection() as connection:
        totals = connection.execute(
            """
            SELECT
                (SELECT COUNT(*)
                 FROM customers
                 WHERE shop_id = ?) AS total_customers,

                (SELECT COALESCE(SUM(amount), 0)
                 FROM credit_entries
                 WHERE shop_id = ?) AS total_credit,

                (SELECT COALESCE(SUM(amount), 0)
                 FROM payments
                 WHERE shop_id = ?) AS total_payments,

                (SELECT COALESCE(SUM(remaining_amount), 0)
                 FROM credit_entries
                 WHERE shop_id = ?) AS outstanding_balance
            """,
            (shop_id, shop_id, shop_id, shop_id)
        ).fetchone()

        overdue_entries = get_overdue_entries(shop_id, today)
        overdue_amount = sum(
            float(entry["remaining_amount"])
            for entry in overdue_entries
        )

        return {
            "total_customers": totals["total_customers"],
            "total_credit": round(float(totals["total_credit"]), 2),
            "total_payments": round(float(totals["total_payments"]), 2),
            "outstanding_balance": round(
                float(totals["outstanding_balance"]), 2
            ),
            "overdue_amount": round(overdue_amount, 2)
        }
