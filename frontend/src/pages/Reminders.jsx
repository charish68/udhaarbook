import { useEffect, useState } from "react";
import { Copy, MessageCircle, RefreshCw } from "lucide-react";
import { getCustomers, generateReminder } from "../services/api";

const languages = [
  { key: "english", label: "English" },
  { key: "hindi", label: "Hindi" },
  { key: "telugu", label: "Telugu" },
];

export default function Reminders() {
  const [customers, setCustomers] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [activeLanguage, setActiveLanguage] = useState("english");
  const [reminder, setReminder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function loadCustomers() {
    try {
      setLoading(true);
      const data = await getCustomers();
      setCustomers(data);
      setCustomerId((current) => {
        if (current && data.some((item) => String(item.customer_id) === current)) {
          return current;
        }
        const firstWithBalance = data.find(
          (item) => Number(item.outstanding_balance) > 0
        );
        return firstWithBalance ? String(firstWithBalance.customer_id) : "";
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCustomers();
  }, []);

  const selectedCustomer = customers.find(
    (customer) => String(customer.customer_id) === customerId
  );

  async function handleGenerate() {
    if (!customerId) return;

    try {
      setGenerating(true);
      setError("");
      setReminder(null);
      setCopied(false);

      const result = await generateReminder(customerId);
      setReminder(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  }

  async function handleCopy() {
    if (!reminder) return;

    try {
      await navigator.clipboard.writeText(
        reminder.reminders[activeLanguage]
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy the message. Please copy it manually.");
    }
  }

  if (loading) {
    return <div className="p-8 text-slate-500">Loading reminders...</div>;
  }

  const message = reminder?.reminders?.[activeLanguage];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reminders</h1>
        <p className="mt-1 text-sm text-slate-500">
          Generate polite payment reminders in your customer's preferred language.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <MessageCircle className="text-blue-600" size={21} />
          <h2 className="text-lg font-semibold text-slate-900">
            Generate Payment Reminder
          </h2>
        </div>

        <div className="mt-5">
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Select Customer
          </label>
          <select
            value={customerId}
            onChange={(event) => {
              setCustomerId(event.target.value);
              setReminder(null);
              setError("");
            }}
            className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          >
            <option value="">Choose a customer</option>
            {customers.map((customer) => (
              <option
                key={customer.customer_id}
                value={customer.customer_id}
              >
                {customer.customer_name}
              </option>
            ))}
          </select>
        </div>

        {selectedCustomer && (
          <div className="mt-4 rounded-xl bg-slate-50 p-4">
            <p className="text-sm text-slate-500">Current outstanding balance</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">
              ₹{Number(selectedCustomer.outstanding_balance).toLocaleString("en-IN")}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={handleGenerate}
          disabled={
            generating ||
            !selectedCustomer ||
            Number(selectedCustomer.outstanding_balance) <= 0
          }
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw size={18} />
          {generating ? "Generating..." : "Generate Reminder"}
        </button>

        {selectedCustomer &&
          Number(selectedCustomer.outstanding_balance) <= 0 && (
            <p className="mt-3 text-sm text-slate-500">
              This customer has no outstanding balance.
            </p>
          )}
      </div>

      {reminder && message && (
        <div className="max-w-3xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Your Reminder Message
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              For {reminder.customer_name} · ₹
              {Number(reminder.amount).toLocaleString("en-IN")}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {languages.map((language) => (
              <button
                key={language.key}
                type="button"
                onClick={() => {
                  setActiveLanguage(language.key);
                  setCopied(false);
                }}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  activeLanguage === language.key
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {language.label}
              </button>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-5">
            <p className="text-sm leading-7 text-slate-700">{message}</p>
          </div>

          <button
            type="button"
            onClick={handleCopy}
            className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Copy size={17} />
            {copied ? "Copied!" : "Copy Message"}
          </button>
        </div>
      )}
    </div>
  );
}
