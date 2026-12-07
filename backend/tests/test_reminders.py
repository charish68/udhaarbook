from reminders import generate_reminders


def test_reminders_include_customer_and_amount():
    result = generate_reminders("Ramesh", 340)

    assert set(result.keys()) == {"english", "hindi", "telugu"}

    for message in result.values():
        assert "Ramesh" in message
        assert "₹340.00" in message


def test_reminders_are_not_empty():
    result = generate_reminders("Priya", 1250)

    assert all(message.strip() for message in result.values())
