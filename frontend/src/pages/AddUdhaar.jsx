import { useEffect, useState } from "react";
import {
  Mic,
  MicOff,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  LoaderCircle,
  RotateCcw,
  ShoppingBag,
  CalendarDays,
  UserRound,
  IndianRupee,
  WandSparkles,
} from "lucide-react";

import {
  getCustomers,
  parseCreditMessage,
  createCustomer,
  addCreditEntry,
} from "../services/api";

function AddUdhaar() {
  const [message, setMessage] = useState("");
  const [customers, setCustomers] = useState([]);
  const [parsed, setParsed] = useState(null);

  const [customerId, setCustomerId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");

  const [items, setItems] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadCustomers() {
    try {
      const data = await getCustomers();
      setCustomers(data);
    } catch {
      setError("Unable to load customers. Check the backend connection.");
    }
  }

  useEffect(() => {
    loadCustomers();
  }, []);

  async function handleParse() {
    if (!message.trim()) {
      setError("Please enter a credit description first.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");
      setParsed(null);

      const result = await parseCreditMessage(message);

      setParsed(result);
      setCustomerName(result.customer_name || "");
      setItems(result.items || "");
      setAmount(String(result.amount || ""));
      setDueDate(result.due_date || "");
      setCustomerId("");
      setPhone("");

      const matchedCustomer = customers.find(
        (customer) =>
          customer.customer_name.toLowerCase() ===
          (result.customer_name || "").toLowerCase()
      );

      if (matchedCustomer) {
        setCustomerId(String(matchedCustomer.customer_id));
      }
    } catch (err) {
      setError(err.message || "Unable to understand this message.");
    } finally {
      setLoading(false);
    }
  }

  function handleVoiceInput() {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Voice input is not supported in this browser. Please use text input.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setListening(true);
      setError("");
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setMessage(transcript);
    };

    recognition.onerror = () => {
      setError("Voice recognition failed. Please try again or type your message.");
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.start();
  }

  async function handleSave() {
    if (!parsed) return;

    if (!items.trim() || !amount || Number(amount) <= 0) {
      setError("Please enter valid items and an amount greater than zero.");
      return;
    }

    if (!customerId && !customerName.trim()) {
      setError("Please enter a customer name.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      let finalCustomerId = customerId;
      let savedCustomerName = customerName.trim();

      if (!finalCustomerId) {
        const newCustomer = await createCustomer(
          customerName.trim(),
          phone.trim()
        );

        finalCustomerId = String(newCustomer.id);
      } else {
        const selectedCustomer = customers.find(
          (customer) => String(customer.customer_id) === finalCustomerId
        );
        if (selectedCustomer) {
          savedCustomerName = selectedCustomer.customer_name;
        }
      }

      await addCreditEntry({
        customer_id: Number(finalCustomerId),
        items: items.trim(),
        amount: Number(amount),
        due_date: dueDate || null,
        notes: notes.trim() || null,
      });

      setSuccess(
        `Credit saved successfully for ${savedCustomerName}. Amount: ₹${Number(amount).toLocaleString("en-IN")}.`
      );

      setMessage("");
      setParsed(null);
      setCustomerId("");
      setCustomerName("");
      setPhone("");
      setItems("");
      setAmount("");
      setDueDate("");
      setNotes("");

      await loadCustomers();
    } catch (err) {
      setError(err.message || "Unable to save this credit entry.");
    } finally {
      setSaving(false);
    }
  }

  function resetForm() {
    setMessage("");
    setParsed(null);
    setCustomerId("");
    setCustomerName("");
    setPhone("");
    setItems("");
    setAmount("");
    setDueDate("");
    setNotes("");
    setError("");
    setSuccess("");
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-600">
          Credit entry
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
          Add Udhaar
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Record customer credit using simple everyday language.
        </p>
      </div>

      {success && (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 size={21} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-bold">Credit recorded successfully</p>
            <p className="mt-1">{success}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white">
            1
          </div>
          <div>
            <p className="text-sm font-bold text-emerald-900">Describe</p>
            <p className="text-xs text-emerald-700">Enter or speak naturally</p>
          </div>
        </div>
        <div className={`flex items-center gap-3 rounded-xl border p-4 ${
          parsed
            ? "border-emerald-200 bg-emerald-50"
            : "border-slate-200 bg-white"
        }`}>
          <div className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
            parsed ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-500"
          }`}>
            2
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">Review & confirm</p>
            <p className="text-xs text-slate-500">Verify before saving</p>
          </div>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <WandSparkles size={22} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Describe the transaction</h3>
              <p className="mt-1 text-sm text-slate-500">
                Let UdhaarBook understand your transaction.
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <label className={labelClass}>What did the customer purchase?</label>
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            rows={4}
            placeholder="Example: Ramesh took 2kg rice and oil, 340 rupees, will pay Friday."
            className={`${inputClass} resize-y leading-6`}
          />

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={handleParse}
              disabled={loading || !message.trim()}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Sparkles size={17} />
              )}
              {loading ? "Understanding..." : "Understand transaction"}
            </button>

            <button
              onClick={handleVoiceInput}
              disabled={listening}
              className={`flex items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition disabled:opacity-50 ${
                listening
                  ? "border-red-200 bg-red-50 text-red-600"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {listening ? <MicOff size={17} /> : <Mic size={17} />}
              {listening ? "Listening..." : "Speak"}
            </button>
          </div>

          <div className="mt-5 rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Try an example
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              "Priya bought groceries worth 1250 rupees, will pay tomorrow."
            </p>
            <button
              onClick={() =>
                setMessage("Priya bought groceries worth 1250 rupees, will pay tomorrow.")
              }
              className="mt-2 text-xs font-bold text-emerald-700 hover:text-emerald-800"
            >
              Use this example
            </button>
          </div>
        </div>
      </section>

      {parsed && (
        <section className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-100 bg-emerald-50/60 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
                <CheckCircle2 size={22} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">Review transaction</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Check and edit the extracted details before saving.
                </p>
              </div>
            </div>
            <span className="rounded-full border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700">
              <Sparkles size={12} className="mr-1 inline" />
              Parsed with {parsed.parser || "rules"}
            </span>
          </div>

          <div className="space-y-5 p-5 sm:p-6">
            <div>
              <label className={labelClass}>
                <UserRound size={15} className="mr-1 inline" />
                Customer
              </label>
              <select
                value={customerId}
                onChange={(event) => setCustomerId(event.target.value)}
                className={inputClass}
              >
                <option value="">Create a new customer</option>
                {customers.map((customer) => (
                  <option
                    key={customer.customer_id}
                    value={String(customer.customer_id)}
                  >
                    {customer.customer_name} — {customer.phone || "No phone"}
                  </option>
                ))}
              </select>
            </div>

            {!customerId && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>New customer name</label>
                  <input
                    value={customerName}
                    onChange={(event) => setCustomerName(event.target.value)}
                    placeholder="Customer name"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Phone number (optional)</label>
                  <input
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="Enter phone number"
                    className={inputClass}
                  />
                </div>
              </div>
            )}

            <div>
              <label className={labelClass}>
                <ShoppingBag size={15} className="mr-1 inline" />
                Items purchased
              </label>
              <input
                value={items}
                onChange={(event) => setItems(event.target.value)}
                placeholder="e.g. 2kg rice and oil"
                className={inputClass}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  <IndianRupee size={15} className="mr-1 inline" />
                  Amount
                </label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  placeholder="Enter amount"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>
                  <CalendarDays size={15} className="mr-1 inline" />
                  Payment due date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(event) => setDueDate(event.target.value)}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Notes (optional)</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Additional transaction notes..."
                className={inputClass}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Credit amount to record
                </p>
                <p className="mt-1 text-2xl font-bold text-slate-900">
                  ₹{Number(amount || 0).toLocaleString("en-IN")}
                </p>
              </div>
              <span className="rounded-lg bg-white px-3 py-2 text-xs font-medium text-slate-500">
                Verify all details before saving
              </span>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
              >
                {saving ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <CheckCircle2 size={17} />
                )}
                {saving ? "Saving..." : "Confirm and save"}
                {!saving && <ArrowRight size={17} />}
              </button>

              <button
                onClick={resetForm}
                disabled={saving}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                <RotateCcw size={16} />
                Start over
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default AddUdhaar;
