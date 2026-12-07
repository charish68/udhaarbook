import pytest
import database


@pytest.fixture(autouse=True)
def isolated_database(tmp_path, monkeypatch):
    test_db = tmp_path / "test_udhaarbook.db"
    monkeypatch.setattr(database, "DB_PATH", test_db)
    database.initialize_database()


@pytest.fixture
def shop_id():
    return "test-shop-001"
