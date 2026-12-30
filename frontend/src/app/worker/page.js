"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  HandCoins,
  Wallet,
  TrendingUp,
  ArrowDownCircle,
  ArrowUpCircle,
  Search,
  Clock,
  CalendarDays,
  CreditCard,
  RefreshCw,
} from "lucide-react";

import apiRequest from "@/lib/api";

export default function WorkerDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  // Fetch Dashboard Data
  const fetchDashboard = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      }

      setError("");

      const data = await apiRequest("/worker-dashboard/overview");

      setDashboard(data);
    } catch (err) {
      setError(err.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Initial Dashboard Fetch
  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        const data = await apiRequest("/worker-dashboard/overview");

        if (!cancelled) {
          setDashboard(data);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to load dashboard");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  const statistics = dashboard?.statistics || {};
  const transactions = dashboard?.recentTransactions || [];

  // Search Transactions
  const filteredTransactions = transactions.filter((trx) =>
    `${trx.id} ${trx.customer} ${trx.type}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Format Currency
  const formatMoney = (amount = 0) =>
    `৳${Number(amount).toLocaleString("en-BD")}`;

  // Format Date
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Dashboard Statistics
  const stats = [
    {
      title: "Assigned Customers",
      value: statistics.assignedCustomers ?? 0,
      subtitle: "Customers under you",
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      title: "Today's Collection",
      value: formatMoney(statistics.todayCollection),
      subtitle: "Loan payments collected today",
      icon: HandCoins,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
    },
    {
      title: "Savings Deposits",
      value: formatMoney(statistics.todaySavingsDeposit),
      subtitle: "Today's deposits",
      icon: Wallet,
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      title: "Total Transactions",
      value: statistics.totalTransactions ?? 0,
      subtitle: "Completed today",
      icon: TrendingUp,
      color: "text-orange-600",
      bg: "bg-orange-50",
    },
  ];

  // Loading State
  if (loading) {
    return (
      <div className="card py-16 text-center text-gray-500">
        Loading worker dashboard...
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="card p-6">
        <p className="text-red-600">{error}</p>

        <button
          onClick={() => fetchDashboard()}
          className="mt-4 rounded-lg bg-emerald-600 px-4 py-2 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Worker Dashboard
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Welcome back! Here is your daily work overview.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-600">
            <CalendarDays size={17} />
            {formatDate(new Date())}
          </div>

          <button
            onClick={() => fetchDashboard(true)}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.title} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">
                    {item.title}
                  </p>

                  <h2 className="mt-2 text-2xl font-bold text-gray-800">
                    {item.value}
                  </h2>
                </div>

                <div className={`rounded-xl p-3 ${item.bg}`}>
                  <Icon size={23} className={item.color} />
                </div>
              </div>

              <p className="mt-3 text-xs text-gray-500">
                {item.subtitle}
              </p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Quick Actions
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

          <Link href="/worker/customers" className="card flex items-center gap-4 transition hover:border-emerald-300">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Users size={22} />
            </div>

            <div>
              <h3 className="font-semibold text-gray-800">Customers</h3>
              <p className="mt-1 text-xs text-gray-500">View customer records</p>
            </div>
          </Link>

          <Link href="/worker/payments" className="card flex items-center gap-4 transition hover:border-emerald-300">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <HandCoins size={22} />
            </div>

            <div>
              <h3 className="font-semibold text-gray-800">Loan Collection</h3>
              <p className="mt-1 text-xs text-gray-500">Record loan payments</p>
            </div>
          </Link>

          <Link href="/worker/savings" className="card flex items-center gap-4 transition hover:border-emerald-300">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
              <ArrowDownCircle size={22} />
            </div>

            <div>
              <h3 className="font-semibold text-gray-800">Savings Deposit</h3>
              <p className="mt-1 text-xs text-gray-500">Record savings deposits</p>
            </div>
          </Link>

          <Link href="/worker/loans" className="card flex items-center gap-4 transition hover:border-emerald-300">
            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
              <CreditCard size={22} />
            </div>

            <div>
              <h3 className="font-semibold text-gray-800">Loan Records</h3>
              <p className="mt-1 text-xs text-gray-500">View loan information</p>
            </div>
          </Link>

        </div>
      </div>

      {/* Collection Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-50 p-3 text-emerald-600">
              <ArrowDownCircle size={23} />
            </div>

            <div>
              <p className="text-sm text-gray-500">Todays Loan Collection</p>

              <h2 className="mt-1 text-2xl font-bold text-gray-800">
                {formatMoney(statistics.todayCollection)}
              </h2>
            </div>
          </div>

          <p className="mt-4 text-xs text-gray-500">
            Total loan payments collected today.
          </p>
        </div>

        <div className="card">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-50 p-3 text-purple-600">
              <ArrowUpCircle size={23} />
            </div>

            <div>
              <p className="text-sm text-gray-500">Todays Savings Deposits</p>

              <h2 className="mt-1 text-2xl font-bold text-gray-800">
                {formatMoney(statistics.todaySavingsDeposit)}
              </h2>
            </div>
          </div>

          <p className="mt-4 text-xs text-gray-500">
            Total savings deposits collected today.
          </p>
        </div>

      </div>

      {/* Recent Transactions */}
      <div className="card overflow-hidden">

        <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              Recent Transactions
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Your recently recorded financial activities.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search transactions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-200 py-2 pl-10 pr-3 text-sm outline-none focus:border-emerald-500"
            />
          </div>

        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">

            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Customer</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {filteredTransactions.map((trx) => (
                <tr key={trx.id}>
                  <td className="font-medium text-gray-700">{trx.id}</td>

                  <td>{trx.customer}</td>

                  <td>
                    <span
                      className={`badge ${
                        trx.type === "Loan Payment"
                          ? "badge-success"
                          : "badge-warning"
                      }`}
                    >
                      {trx.type}
                    </span>
                  </td>

                  <td className="font-semibold text-gray-800">
                    {formatMoney(trx.amount)}
                  </td>

                  <td>{trx.method?.replace("_", " ") || "—"}</td>

                  <td>{formatDate(trx.date)}</td>
                </tr>
              ))}

              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-gray-500">
                    No transactions found.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

      </div>

      {/* Footer */}
      <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white p-4 text-sm text-gray-500">
        <Clock size={17} />
        Dashboard data is synced with your account.
      </div>

    </div>
  );
}