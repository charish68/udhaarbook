import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Users,
  IndianRupee,
  RefreshCw,
  Phone,
  AlertCircle,
  CheckCircle2,
  UserRound,
} from "lucide-react";
import { getCustomers, getOverdue } from "../services/api";

function currency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [overdueIds, setOverdueIds] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadCustomers() {
    try {
      setLoading(true);
      setError("");

      const [customerData, overdueData] = await Promise.all([
        getCustomers(),
        getOverdue(),
      ]);

      setCustomers(customerData);
      setOverdueIds([
        ...new Set((overdueData.entries || []).map(
          (entry) => entry.customer_id
        )),
      ]);
    } catch {
      setError("Unable to load customers. Check the backend connection.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCustomers();
  }, []);

  const filteredCustomers = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return customers;

    return customers.filter((customer) =>
      customer.customer_name.toLowerCase().includes(term) ||
      (customer.phone || "").includes(term)
    );
  }, [customers, search]);

  const totalOutstanding = customers.reduce(
    (total, customer) => total + (customer.outstanding_balance || 0),
    0
  );

  const overdueCount = customers.filter((customer) =>
    overdueIds.includes(customer.customer_id)
  ).length;

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-600">
            Customer management
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Customers
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Keep track of customer credit, advances and pending payments.
          </p>
        </div>

        <button
          onClick={loadCustomers}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Users size={21} />
            </div>
            <span className="text-xs font-medium text-slate-400">PEOPLE</span>
          </div>
          <p className="mt-5 text-sm font-medium text-slate-500">
            Total Customers
          </p>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            {customers.length}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Customers in your shop ledger
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <IndianRupee size={21} />
            </div>
            <span className="text-xs font-medium text-slate-400">RECEIVABLE</span>
          </div>
          <p className="mt-5 text-sm font-medium text-slate-500">
            Total Outstanding
          </p>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            {currency(totalOutstanding)}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Amount customers still owe
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between">
            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <AlertCircle size={21} />
            </div>
            <span className="text-xs font-medium text-slate-400">FOLLOW-UP</span>
          </div>
          <p className="mt-5 text-sm font-medium text-slate-500">
            Customers Overdue
          </p>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            {overdueCount}
          </p>
          <p className="mt-2 text-xs text-slate-400">
            Customers with past-due entries
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Customer directory
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Search and review individual customer balances.
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {filteredCustomers.length} customers
          </span>
        </div>

        <div className="border-b border-slate-100 p-5">
          <div className="relative max-w-lg">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by customer name or phone..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-50"
            />
          </div>
        </div>

        {error && (
          <p className="m-5 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {loading ? (
          <div className="p-12 text-center text-sm text-slate-500">
            <RefreshCw className="mx-auto mb-3 animate-spin text-emerald-600" size={22} />
            Loading customers...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Customer</th>
                  <th className="px-6 py-4 font-semibold">Phone</th>
                  <th className="px-6 py-4 font-semibold">Outstanding</th>
                  <th className="px-6 py-4 font-semibold">Advance</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredCustomers.map((customer) => {
                  const isOverdue = overdueIds.includes(customer.customer_id);

                  return (
                    <tr
                      key={customer.customer_id}
                      className="transition hover:bg-slate-50/80"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-4">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-emerald-100 bg-emerald-50 font-bold text-emerald-700">
                            <UserRound size={18} />
                          </div>
                          <span className="font-semibold text-slate-800">
                            {customer.customer_name}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-slate-500">
                        <span className="flex items-center gap-2">
                          <Phone size={14} className="text-slate-400" />
                          {customer.phone || "Not provided"}
                        </span>
                      </td>

                      <td className="px-6 py-4 font-bold text-slate-900">
                        {currency(customer.outstanding_balance)}
                      </td>

                      <td className="px-6 py-4 font-medium text-slate-600">
                        {currency(customer.advance_balance)}
                      </td>

                      <td className="px-6 py-4">
                        {isOverdue ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
                            <AlertCircle size={13} />
                            Overdue
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 size={13} />
                            Clear
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {filteredCustomers.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-6 py-14 text-center">
                      <Users size={30} className="mx-auto mb-3 text-slate-300" />
                      <p className="font-semibold text-slate-700">
                        {search ? "No matching customers" : "No customers yet"}
                      </p>
                      <p className="mt-1 text-sm text-slate-400">
                        {search
                          ? "Try another name or phone number."
                          : "Customers will appear here when you add credit entries."}
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Customers;
