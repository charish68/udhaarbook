import { useEffect, useState } from "react";
import {
  IndianRupee,
  Users,
  AlertCircle,
  TrendingUp,
  RefreshCw,
  ArrowUpRight,
  Wallet,
} from "lucide-react";

import {
  getSummary,
  getCustomers,
  getOverdue,
} from "../services/api";

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [overdue, setOverdue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    try {
      setLoading(true);
      setError("");

      const [summaryData, customerData, overdueData] =
        await Promise.all([
          getSummary(),
          getCustomers(),
          getOverdue(),
        ]);

      setSummary(summaryData);
      setCustomers(customerData);
      setOverdue(overdueData.entries || []);
    } catch (err) {
      setError(
        "Unable to load dashboard data. Please check whether the backend server is running."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const overdueCustomerIds = new Set(
    overdue.map((entry) => entry.customer_id)
  );

  const stats = summary
    ? [
        {
          title: "Total Outstanding",
          amount: formatCurrency(summary.outstanding_balance),
          icon: Wallet,
          style: "bg-blue-50 text-blue-600",
          accent: "border-l-blue-500",
        },
        {
          title: "Overdue Amount",
          amount: formatCurrency(summary.overdue_amount),
          icon: AlertCircle,
          style: "bg-red-50 text-red-600",
          accent: "border-l-red-500",
        },
        {
          title: "Total Customers",
          amount: summary.total_customers,
          icon: Users,
          style: "bg-emerald-50 text-emerald-600",
          accent: "border-l-emerald-500",
        },
        {
          title: "Total Credit",
          amount: formatCurrency(summary.total_credit),
          icon: TrendingUp,
          style: "bg-violet-50 text-violet-600",
          accent: "border-l-violet-500",
        },
      ]
    : [];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {new Date().toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>

          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Here's an overview of your shop's credit ledger.
          </p>
        </div>

        <button
          onClick={loadDashboard}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button
            onClick={loadDashboard}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {loading && !summary ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-slate-500 shadow-sm">
          Loading your ledger...
        </div>
      ) : summary ? (
        <>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map(({ title, amount, icon: Icon, style, accent }) => (
              <div
                key={title}
                className={`rounded-2xl border border-slate-200 border-l-4 ${accent} bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md`}
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">{title}</p>
                  <div className={`rounded-xl p-3 ${style}`}>
                    <Icon size={21} />
                  </div>
                </div>

                <p className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
                  {amount}
                </p>
                <div className="mt-3 flex items-center gap-1 text-xs text-slate-400">
                  <ArrowUpRight size={14} />
                  <span>Current ledger total</span>
                </div>
              </div>
            ))}
          </div>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Customer Overview
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Track outstanding credit and overdue accounts.
                </p>
              </div>

              <span className="flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Live data
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Customer</th>
                    <th className="px-6 py-4 font-semibold">Phone</th>
                    <th className="px-6 py-4 font-semibold">Outstanding</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {customers.map((customer) => {
                    const isOverdue = overdueCustomerIds.has(
                      customer.customer_id
                    );

                    return (
                      <tr
                        key={customer.customer_id}
                        className="transition hover:bg-slate-50/80"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-sm font-bold text-emerald-700">
                              {customer.customer_name?.charAt(0)?.toUpperCase()}
                            </div>
                            <span className="font-semibold text-slate-800">
                              {customer.customer_name}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-slate-500">
                          {customer.phone || "—"}
                        </td>

                        <td className="px-6 py-4 font-bold text-slate-900">
                          {formatCurrency(customer.outstanding_balance)}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                              isOverdue
                                ? "bg-red-50 text-red-600"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${
                              isOverdue ? "bg-red-500" : "bg-emerald-500"
                            }`} />
                            {isOverdue ? "Overdue" : "No overdue"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}

                  {customers.length === 0 && (
                    <tr>
                      <td
                        colSpan="4"
                        className="px-6 py-12 text-center text-slate-500"
                      >
                        No customers found. Add your first customer to get started.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-100 bg-slate-50/60 px-6 py-3">
              <p className="text-xs text-slate-500">
                Showing {customers.length} customers from your current shop ledger.
              </p>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}

export default Dashboard;
