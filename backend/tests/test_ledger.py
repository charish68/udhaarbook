import pytest

from ledger import (
    create_customer,
    get_customer_balance,
    add_credit,
    add_payment,
    get_overdue_entries,
    get_summary,
    list_customers,
)


def test_create_customer(shop_id):
    customer = create_customer(shop_id, "Ramesh", "9876543210")

    assert customer["name"] == "Ramesh"
    assert customer["phone"] == "9876543210"
    assert customer["advance_balance"] == 0


def test_duplicate_customer_not_created(shop_id):
    first = create_customer(shop_id, "Ramesh")
    second = create_customer(shop_id, "Ramesh")

    assert first["id"] == second["id"]
    assert len(list_customers(shop_id)) == 1


def test_empty_customer_name_rejected(shop_id):
    with pytest.raises(ValueError, match="Customer name cannot be empty"):
        create_customer(shop_id, "   ")


def test_credit_creation_and_balance(shop_id):
    customer = create_customer(shop_id, "Ramesh")

    entry = add_credit(
        shop_id, customer["id"], "Rice and oil", 340
    )

    balance = get_customer_balance(shop_id, customer["id"])

    assert entry["amount"] == 340
    assert entry["remaining_amount"] == 340
    assert balance["outstanding_balance"] == 340
    assert balance["advance_balance"] == 0


def test_advance_is_applied_to_new_credit(shop_id):
    customer = create_customer(shop_id, "Ramesh")

    add_payment(shop_id, customer["id"], 100)

    entry = add_credit(
        shop_id, customer["id"], "Rice", 70
    )

    balance = get_customer_balance(shop_id, customer["id"])

    assert entry["advance_applied"] == 70
    assert entry["remaining_amount"] == 0
    assert balance["advance_balance"] == 30
    assert balance["outstanding_balance"] == 0


def test_fifo_payment_allocation(shop_id):
    customer = create_customer(shop_id, "Ramesh")

    first = add_credit(
        shop_id, customer["id"], "Rice", 100
    )
    second = add_credit(
        shop_id, customer["id"], "Oil", 200
    )

    payment = add_payment(shop_id, customer["id"], 150)

    assert payment["allocations"] == [
        {
            "credit_entry_id": first["entry_id"],
            "allocated_amount": 100.0
        },
        {
            "credit_entry_id": second["entry_id"],
            "allocated_amount": 50.0
        }
    ]

    balance = get_customer_balance(shop_id, customer["id"])
    assert balance["outstanding_balance"] == 150


def test_excess_payment_becomes_advance(shop_id):
    customer = create_customer(shop_id, "Priya")

    payment = add_payment(shop_id, customer["id"], 500)

    balance = get_customer_balance(shop_id, customer["id"])

    assert payment["advance_added"] == 500
    assert balance["outstanding_balance"] == 0
    assert balance["advance_balance"] == 500


def test_overdue_entries(shop_id):
    customer = create_customer(shop_id, "Kumar")

    add_credit(
        shop_id,
        customer["id"],
        "Wheat",
        300,
        due_date="2026-12-05"
    )

    add_credit(
        shop_id,
        customer["id"],
        "Rice",
        200,
        due_date="2026-12-10"
    )

    overdue = get_overdue_entries(
        shop_id,
        today="2026-12-07"
    )

    assert len(overdue) == 1
    assert overdue[0]["items"] == "Wheat"
    assert overdue[0]["remaining_amount"] == 300


def test_paid_credit_is_not_overdue(shop_id):
    customer = create_customer(shop_id, "Priya")

    add_credit(
        shop_id,
        customer["id"],
        "Rice",
        250,
        due_date="2026-12-05"
    )

    add_payment(shop_id, customer["id"], 250)

    overdue = get_overdue_entries(
        shop_id,
        today="2026-12-07"
    )

    assert overdue == []


def test_shop_data_isolation(shop_id):
    customer = create_customer(shop_id, "Ramesh")

    add_credit(
        shop_id, customer["id"], "Rice", 340
    )

    other_shop = "another-shop"

    assert list_customers(other_shop) == []

    with pytest.raises(ValueError, match="Customer not found"):
        get_customer_balance(other_shop, customer["id"])


def test_dashboard_summary(shop_id):
    customer = create_customer(shop_id, "Ramesh")

    add_credit(
        shop_id,
        customer["id"],
        "Rice",
        340,
        due_date="2026-12-05"
    )

    add_payment(shop_id, customer["id"], 100)

    summary = get_summary(
        shop_id,
        today="2026-12-07"
    )

    assert summary["total_customers"] == 1
    assert summary["total_credit"] == 340
    assert summary["total_payments"] == 100
    assert summary["outstanding_balance"] == 240
    assert summary["overdue_amount"] == 240


def test_invalid_credit_rejected(shop_id):
    customer = create_customer(shop_id, "Ramesh")

    with pytest.raises(ValueError, match="Credit amount must be greater than zero"):
        add_credit(shop_id, customer["id"], "Rice", 0)


def test_invalid_payment_rejected(shop_id):
    customer = create_customer(shop_id, "Ramesh")

    with pytest.raises(ValueError, match="Payment amount must be greater than zero"):
        add_payment(shop_id, customer["id"], -50)
