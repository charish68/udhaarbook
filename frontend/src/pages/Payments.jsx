import { useEffect, useState } from "react";
import {
  Wallet,
  IndianRupee,
  UserRound,
  Receipt,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  RefreshCw,
  ArrowDownToLine,
} from "lucide-react";
import { getCustomers, recordPayment } from "../services/api";

function currency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);
}

export default function Payments() {
  const [customers, setCustomers] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  async function loadCustomers() {
    try {
      setLoading(true);
      setError("");
      const data = await getCustomers();
      setCustomers(data);
      setCustomerId((current) =>
        current && data.some((item) => String(item.customer_id) === current)
          ? current
          : data.length
            ? String(data[0].customer_id)
            : ""
      );
    } catch (err) {
      setError(err.message || "Unable to load customers.");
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

  async function handlePayment(event) {
    event.preventDefault();
    setError("");
    setSuccess(null);

    if (!customerId || !amount || Number(amount) <= 0) {
      setError("Select a customer and enter a valid payment amount.");
      return;
    }

    try {
      setSaving(true);
      const result = await recordPayment(customerId, amount, notes);
      setSuccess(result);
      setAmount("");
      setNotes("");
      await loadCustomers();
    } catch (err) {
      setError(err.message || "Unable to record payment.");
    } finally {
      setSaving(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-50";

  const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-3 p-12 text-sm text-slate-500">
        <LoaderCircle size={20} className="animate-spin text-emerald-600" />
        Loading payments...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-600">
            Money received
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Payments
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Record customer payments and update outstanding balances.
          </p>
        </div>

        <button
          onClick={loadCustomers}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {success && (
        <section className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-emerald-100 bg-emerald-50 p-5">
            <div className="rounded-full bg-emerald-100 p-2 text-emerald-700">
              <CheckCircle2 size={22} />
            </div>
            <div>
              <h3 className="font-bold text-emerald-900">
                Payment recorded successfully!
              </h3>
              <p className="mt-1 text-sm text-emerald-700">
                Your customer ledger has been updated.
              </p>
            </div>
          </div>

          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Payment ID
              </p>
              <p className="mt-2 text-xl font-bold text-slate-900">
                #{success.payment_id}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Amount received
              </p>
              <p className="mt-2 text-xl font-bold text-emerald-700">
                {currency(success.payment_amount)}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Credit entries updated
              </p>
              <p className="mt-2 text-xl font-bold text-slate-900">
                {success.allocations.length}
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Advance added
              </p>
              <p className="mt-2 text-xl font-bold text-slate-900">
                {currency(success.advance_added)}
              </p>
            </div>
          </div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <Wallet size={22} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">Record a payment</h2>
              <p className="mt-1 text-xs text-slate-500">
                Enter the amount received from your customer.
              </p>
            </div>
          </div>

          {!customers.length ? (
            <div className="py-10 text-center">
              <UserRound size={30} className="mx-auto mb-3 text-slate-300" />
              <p className="font-semibold text-slate-700">No customers found</p>
              <p className="mt-1 text-sm text-slate-500">
                Add a customer before recording a payment.
              </p>
            </div>
          ) : (
            <form onSubmit={handlePayment} className="mt-5 space-y-5">
              <div>
                <label className={labelClass}>Select customer</label>
                <select
                  value={customerId}
                  onChange={(event) => setCustomerId(event.target.value)}
                  className={inputClass}
                  required
                >
                  <option value="">Choose a customer</option>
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

              {selectedCustomer && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <UserRound size={17} className="text-slate-500" />
                    <span className="text-sm font-bold text-slate-800">
                      {selectedCustomer.customer_name}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-slate-500">Outstanding balance</span>
                    <strong className="text-slate-900">
                      {currency(selectedCustomer.outstanding_balance)}
                    </strong>
                  </div>
                  <div className="mt-3 flex justify-between gap-3 border-t border-slate-200 pt-3 text-sm">
                    <span className="text-slate-500">Available advance</span>
                    <strong className="text-emerald-700">
                      {currency(selectedCustomer.advance_balance)}
                    </strong>
                  </div>
                </div>
              )}

              <div>
                <label className={labelClass}>Payment amount (₹)</label>
                <div className="relative">
                  <IndianRupee
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    placeholder="Enter amount received"
                    className={`${inputClass} pl-11`}
                    required
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Notes (optional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="e.g. Cash payment"
                  className={inputClass}
                />
              </div>

              <button
                type="submit"
                disabled={saving || !customers.length}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <ArrowDownToLine size={18} />
                )}
                {saving ? "Recording payment..." : "Record payment"}
              </button>
            </form>
          )}
        </section>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600 w-fit">
              <Receipt size={21} />
            </div>
            <h3 className="mt-4 font-bold text-slate-900">
              Automatic allocation
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Payments are applied to the oldest unpaid credit entries first.
              Any excess amount is saved as customer advance.
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
            <div className="rounded-xl bg-white p-3 text-emerald-700 w-fit">
              <CheckCircle2 size={21} />
            </div>
            <h3 className="mt-4 font-bold text-emerald-900">
              Ledger stays updated
            </h3>
            <p className="mt-2 text-sm leading-6 text-emerald-800">
              Customer balances and overdue amounts update automatically after
              a successful payment.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
