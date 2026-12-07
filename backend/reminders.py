def generate_reminders(customer_name, amount):
    amount_text = f"₹{amount:,.2f}"

    return {
        "english": (
            f"Hello {customer_name}, this is a friendly reminder "
            f"that your pending balance is {amount_text}. "
            "Please make the payment when convenient. Thank you!"
        ),
        "hindi": (
            f"Namaste {customer_name} ji, aapka "
            f"{amount_text} ka payment abhi baki hai. "
            "Kripya suvidha ke anusaar payment kar dein. Dhanyavaad!"
        ),
        "telugu": (
            f"Namaskaram {customer_name} garu, "
            f"mee pending amount {amount_text}. "
            "Dayachesi meeku veelainappudu payment cheyandi. Dhanyavaadalu!"
        )
    }
