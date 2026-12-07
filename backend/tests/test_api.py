from datetime import date, timedelta

import pytest
from fastapi.testclient import TestClient

from main import app


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


def test_health_endpoint(client):
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"
    assert response.json()["application"] == "UdhaarBook"


def test_create_and_list_customer(client):
    headers = {"X-Shop-Id": "api-shop-001"}

    response = client.post(
        "/api/customers",
        headers=headers,
        json={"name": "Ramesh", "phone": "9876543210"},
    )

    assert response.status_code == 200
    customer = response.json()
    assert customer["name"] == "Ramesh"

    response = client.get("/api/customers", headers=headers)

    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["name"] == "Ramesh"


def test_customer_validation(client):
    response = client.post(
        "/api/customers",
        json={"name": ""},
    )

    assert response.status_code == 422


def test_credit_payment_and_customer_detail(client):
    headers = {"X-Shop-Id": "api-shop-002"}

    customer_response = client.post(
        "/api/customers",
        headers=headers,
        json={"name": "Priya"},
    )
    customer_id = customer_response.json()["id"]

    credit_response = client.post(
        "/api/entries",
        headers=headers,
        json={
            "customer_id": customer_id,
            "items": "Groceries",
            "amount": 500,
            "due_date": (date.today() + timedelta(days=5)).isoformat(),
        },
    )

    assert credit_response.status_code == 200
    assert credit_response.json()["remaining_amount"] == 500

    payment_response = client.post(
        f"/api/customers/{customer_id}/payment",
        headers=headers,
        json={"amount": 200},
    )

    assert payment_response.status_code == 200

    detail_response = client.get(
        f"/api/customers/{customer_id}",
        headers=headers,
    )

    assert detail_response.status_code == 200
    detail = detail_response.json()
    assert detail["outstanding_balance"] == 300
    assert len(detail["entries"]) == 1
    assert len(detail["payments"]) == 1


def test_parse_endpoint(client):
    response = client.post(
        "/api/parse",
        json={
            "message": "Ramesh took 2kg rice and oil, 340 rupees, will pay Friday."
        },
    )

    assert response.status_code == 200
    result = response.json()
    assert result["customer_name"] == "Ramesh"
    assert result["items"] == "2kg rice and oil"
    assert result["amount"] == 340.0


def test_reminder_endpoint(client):
    headers = {"X-Shop-Id": "api-shop-003"}

    customer_response = client.post(
        "/api/customers",
        headers=headers,
        json={"name": "Kumar"},
    )
    customer_id = customer_response.json()["id"]

    client.post(
        "/api/entries",
        headers=headers,
        json={
            "customer_id": customer_id,
            "items": "Rice",
            "amount": 340,
        },
    )

    response = client.post(
        f"/api/customers/{customer_id}/reminder",
        headers=headers,
    )

    assert response.status_code == 200
    result = response.json()
    assert result["customer_name"] == "Kumar"
    assert result["amount"] == 340
    assert set(result["reminders"].keys()) == {
        "english", "hindi", "telugu"
    }


def test_overdue_endpoint(client):
    headers = {"X-Shop-Id": "api-shop-004"}

    customer_response = client.post(
        "/api/customers",
        headers=headers,
        json={"name": "Anil"},
    )
    customer_id = customer_response.json()["id"]

    client.post(
        "/api/entries",
        headers=headers,
        json={
            "customer_id": customer_id,
            "items": "Wheat",
            "amount": 250,
            "due_date": (date.today() - timedelta(days=1)).isoformat(),
        },
    )

    response = client.get("/api/overdue", headers=headers)

    assert response.status_code == 200
    result = response.json()
    assert result["count"] == 1
    assert result["total_overdue"] == 250


def test_demo_seed_is_idempotent(client):
    headers = {"X-Shop-Id": "api-demo-test"}

    first_response = client.post("/api/demo/seed", headers=headers)

    assert first_response.status_code == 200
    assert first_response.json()["status"] == "seeded"
    assert len(first_response.json()["customers"]) == 3

    second_response = client.post("/api/demo/seed", headers=headers)

    assert second_response.status_code == 200
    assert second_response.json()["status"] == "already_seeded"
    assert second_response.json()["summary"]["total_customers"] == 3


def test_shop_isolation(client):
    headers_a = {"X-Shop-Id": "api-shop-a"}
    headers_b = {"X-Shop-Id": "api-shop-b"}

    client.post(
        "/api/customers",
        headers=headers_a,
        json={"name": "Private Customer"},
    )

    response = client.get("/api/customers", headers=headers_b)

    assert response.status_code == 200
    assert response.json() == []


def test_update_customer(client):
    headers = {"X-Shop-Id": "api-shop-update"}

    create_response = client.post(
        "/api/customers",
        headers=headers,
        json={"name": "Old Name"},
    )
    customer_id = create_response.json()["id"]

    response = client.patch(
        f"/api/customers/{customer_id}",
        headers=headers,
        json={"name": "New Name", "phone": "9999999999"},
    )

    assert response.status_code == 200
    assert response.json()["name"] == "New Name"
    assert response.json()["phone"] == "9999999999"
