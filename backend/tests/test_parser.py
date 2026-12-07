from datetime import date

from parser import parse_credit_message, parse_due_date


def test_parse_credit_message():
    result = parse_credit_message(
        "Ramesh took 2kg rice and oil, 340 rupees, will pay Friday.",
        today=date(2026, 12, 7),
    )

    assert result["customer_name"] == "Ramesh"
    assert result["items"] == "2kg rice and oil"
    assert result["amount"] == 340.0
    assert result["due_date"] == "2026-12-11"
    assert result["parser"] == "rules"


def test_parse_due_date_tomorrow():
    assert parse_due_date("tomorrow", today=date(2026, 12, 7)) == "2026-12-08"


def test_parse_due_date_day_after_tomorrow():
    assert parse_due_date(
        "day after tomorrow", today=date(2026, 12, 7)
    ) == "2026-12-09"


def test_parse_due_date_iso():
    assert parse_due_date(
        "2026-12-20", today=date(2026, 12, 7)
    ) == "2026-12-20"
