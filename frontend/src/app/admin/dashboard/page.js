"use client";

import { useEffect, useState } from "react";

import {
  Users,
  Wallet,
  HandCoins,
  PiggyBank,
  Receipt,
  TrendingUp,
  RefreshCw,
} from "lucide-react";

import apiRequest from "@/lib/api";

// Currency formatter
const formatCurrency = (amount) => {
  return `৳ ${Number(amount || 0).toLocaleString("en-IN")}`;
};

// Dashboard statistics configuration
const statsConfig = [
  {
    title: "Total Customers",
    key: "customers",
    icon: Users,
    color: "bg-blue-100 text-blue-600",
    format: (value) => Number(value || 0).toLocaleString("en-IN"),
  },
  {
    title: "Total Loan Principal",
    key: "principal",
    icon: Wallet,
    color: "bg-purple-100 text-purple-600",
    format: formatCurrency,
  },
  {
    title: "Total Interest",
    key: "interest",
    icon: HandCoins,
    color: "bg-orange-100 text-orange-600",
    format: formatCurrency,
  },
  {
    title: "Total Collection",
    key: "collection",
    icon: Receipt,
    color: "bg-green-100 text-green-600",
    format: formatCurrency,
  },
  {
    title: "Outstanding Loan",
    key: "outstanding",
    icon: TrendingUp,
    color: "bg-red-100 text-red-600",
    format: formatCurrency,
  },
  {
    title: "Total Savings",
    key: "savings",
    icon: PiggyBank,
    color: "bg-teal-100 text-teal-600",
    format: formatCurrency,
  },
];

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  // Initial dashboard loading
  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        const data = await apiRequest("/dashboard/overview");

        if (!data.success) {
          throw new Error(
            data.message || "Dashboard loading failed"
          );
        }

        if (!cancelled) {
          setDashboard(data);
          setError("");
        }

      } catch (err) {
        if (!cancelled) {
          setError(
            err.message || "Failed to load dashboard"
          );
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

  // Manual refresh
  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/dashboard/overview");

      if (!data.success) {
        throw new Error(
          data.message || "Dashboard loading failed"
        );
      }

      setDashboard(data);

    } catch (err) {
      setError(
        err.message || "Failed to load dashboard"
      );

    } finally {
      setLoading(false);
    }
  };

  // Dashboard values
  const stats = dashboard
    ? {
        customers: dashboard.customers?.total || 0,

        principal:
          dashboard.loans?.totalDisbursed || 0,

        interest:
          dashboard.loans?.totalInterest || 0,

        collection:
          dashboard.payments?.totalCollected || 0,

        outstanding:
          dashboard.loans?.totalOutstanding || 0,

        savings:
          dashboard.savings?.currentBalance || 0,
      }
    : {};

  return (
    <div>

      {/* Dashboard Header */}

      <div className="mb-8 flex items-center justify-between">

        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Dashboard
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Overview of your loan and savings management system.
          </p>
        </div>

        <button
          onClick={fetchDashboard}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />

          Refresh
        </button>

      </div>

      {/* Error Message */}

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">

          {error}

          <button
            onClick={fetchDashboard}
            className="ml-3 font-semibold underline"
          >
            Try Again
          </button>

        </div>
      )}

      {/* Statistics Cards */}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

        {statsConfig.map((item) => {

          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
            >

              <div className="flex items-center justify-between">

                <div>

                  <p className="text-sm text-gray-500">
                    {item.title}
                  </p>

                  <h2 className="mt-3 text-2xl font-bold text-gray-800">

                    {loading
                      ? "Loading..."
                      : item.format(stats[item.key])}

                  </h2>

                </div>

                <div
                  className={`rounded-lg p-3 ${item.color}`}
                >
                  <Icon size={24} />
                </div>

              </div>

            </div>
          );

        })}

      </div>

      {/* Recent Transactions */}

      <div className="mt-8 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">

        <h2 className="text-lg font-semibold text-gray-800">
          Recent Transactions
        </h2>

        <div className="mt-6 overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead>
              <tr className="border-b text-gray-500">

                <th className="pb-4">
                  Customer
                </th>

                <th className="pb-4">
                  Transaction
                </th>

                <th className="pb-4">
                  Amount
                </th>

                <th className="pb-4">
                  Date
                </th>

                <th className="pb-4">
                  Status
                </th>

              </tr>
            </thead>

            <tbody>

              {loading ? (

                <tr>
                  <td
                    colSpan="5"
                    className="py-10 text-center text-gray-400"
                  >
                    Loading transactions...
                  </td>
                </tr>

              ) : dashboard?.recentTransactions?.length > 0 ? (

                dashboard.recentTransactions.map((transaction) => (

                  <tr
                    key={transaction.id}
                    className="border-b last:border-0"
                  >

                    <td className="py-4 font-medium text-gray-800">
                      {transaction.customer}
                    </td>

                    <td className="py-4 text-gray-600">
                      {transaction.transaction}
                    </td>

                    <td className="py-4 font-semibold text-gray-800">
                      {formatCurrency(transaction.amount)}
                    </td>

                    <td className="py-4 text-gray-600">
                      {transaction.date
                        ? new Date(
                            transaction.date
                          ).toLocaleDateString("en-GB")
                        : "-"}
                    </td>

                    <td className="py-4">

                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                        {transaction.status}
                      </span>

                    </td>

                  </tr>

                ))

              ) : (

                <tr>
                  <td
                    colSpan="5"
                    className="py-10 text-center text-gray-400"
                  >
                    No transactions available.
                  </td>
                </tr>

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}