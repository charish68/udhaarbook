const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8001/api").replace(/\/$/, "");
const SHOP_ID = "demo-shop-001";

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      "X-Shop-Id": SHOP_ID,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || `Request failed: ${response.status}`);
  }

  return data;
}

export function getSummary() {
  return request("/summary");
}

export function getCustomers() {
  return request("/customers");
}

export function getOverdue() {
  return request("/overdue");
}

export function parseCreditMessage(message) {
  return request("/parse", {
    method: "POST",
    body: JSON.stringify({ message }),
  });
}

export function createCustomer(name, phone) {
  return request("/customers", {
    method: "POST",
    body: JSON.stringify({ name, phone: phone || null }),
  });
}

export function addCreditEntry(payload) {
  return request("/entries", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function recordPayment(customerId, amount, notes) {
  return request(`/customers/${customerId}/payment`, {
    method: "POST",
    body: JSON.stringify({
      amount: Number(amount),
      notes: notes || null,
    }),
  });
}

export function generateReminder(customerId) {
  return request(`/customers/${customerId}/reminder`, {
    method: "POST",
  });
}
