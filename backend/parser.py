import re
from datetime import date, timedelta


WEEKDAYS = {
    "monday": 0,
    "tuesday": 1,
    "wednesday": 2,
    "thursday": 3,
    "friday": 4,
    "saturday": 5,
    "sunday": 6,
}


def parse_due_date(text, today=None):
    today = today or date.today()
    text = text.lower()

    if "day after tomorrow" in text:
        return (today + timedelta(days=2)).isoformat()

    if "tomorrow" in text:
        return (today + timedelta(days=1)).isoformat()

    if "today" in text:
        return today.isoformat()

    match = re.search(
        r"\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b",
        text
    )

    if match:
        target_day = WEEKDAYS[match.group(1)]
        days_ahead = (target_day - today.weekday()) % 7

        if days_ahead == 0:
            days_ahead = 7

        return (today + timedelta(days=days_ahead)).isoformat()

    date_match = re.search(
        r"\b(\d{4}-\d{2}-\d{2})\b",
        text
    )

    if date_match:
        try:
            return date.fromisoformat(date_match.group(1)).isoformat()
        except ValueError:
            return None

    return None


def parse_credit_message(message, today=None):
    if not message or not message.strip():
        raise ValueError("Message cannot be empty")

    text = message.strip()

    amount_match = re.search(
        r"(?:₹|rs\.?|rupees?)\s*([\d,]+(?:\.\d+)?)"
        r"|([\d,]+(?:\.\d+)?)\s*(?:₹|rs\.?|rupees?)",
        text,
        re.IGNORECASE
    )

    if not amount_match:
        raise ValueError("Could not identify the credit amount")

    amount_text = amount_match.group(1) or amount_match.group(2)
    amount = float(amount_text.replace(",", ""))

    if amount <= 0:
        raise ValueError("Amount must be greater than zero")

    customer_match = re.search(
        r"^\s*([A-Za-z][A-Za-z .'-]*?)\s+"
        r"(?:took|bought|purchased|owes|has taken)\s+",
        text,
        re.IGNORECASE
    )

    if not customer_match:
        raise ValueError("Could not identify the customer name")

    customer_name = customer_match.group(1).strip()

    items_start = customer_match.end()
    items_end = amount_match.start()

    items = text[items_start:items_end].strip(" ,.-")

    if not items:
        raise ValueError("Could not identify the purchased items")

    due_date = parse_due_date(text, today)

    return {
        "customer_name": customer_name,
        "items": items,
        "amount": amount,
        "due_date": due_date,
        "parser": "rules"
    }
