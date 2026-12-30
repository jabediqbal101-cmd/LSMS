"use client";

import { useState } from "react";
import {
  Search,
  Wallet,
  HandCoins,
  TrendingUp,
  FileBarChart,
  Printer,
} from "lucide-react";

const transactions = [
  {
    id: "TRX-001",
    customer: "Rahim Ahmed",
    type: "Loan Payment",
    amount: 10000,
    date: "2026-11-05",
    method: "Cash",
  },
  {
    id: "TRX-002",
    customer: "Karim Uddin",
    type: "Savings Deposit",
    amount: 3000,
    date: "2026-11-05",
    method: "Bank",
  },
  {
    id: "TRX-003",
    customer: "Rahim Ahmed",
    type: "Savings Withdrawal",
    amount: 2000,
    date: "2026-11-04",
    method: "Cash",
  },
  {
    id: "TRX-004",
    customer: "Abdul Hasan",
    type: "Loan Payment",
    amount: 5000,
    date: "2026-11-03",
    method: "Mobile Banking",
  },
  {
    id: "TRX-005",
    customer: "Rahim Ahmed",
    type: "Savings Deposit",
    amount: 5000,
    date: "2026-11-02",
    method: "Cash",
  },
];

const formatMoney = (amount) =>
  `৳${amount.toLocaleString("en-BD")}`;

export default function WorkerReportsPage() {
  const [search, setSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const filteredTransactions = transactions.filter((trx) => {
    const query = search.toLowerCase();

    const matchesSearch =
      trx.id.toLowerCase().includes(query) ||
      trx.customer.toLowerCase().includes(query) ||
      trx.type.toLowerCase().includes(query);

    const matchesStart = !startDate || trx.date >= startDate;
    const matchesEnd = !endDate || trx.date <= endDate;

    return matchesSearch && matchesStart && matchesEnd;
  });

  const loanCollection = filteredTransactions
    .filter((trx) => trx.type === "Loan Payment")
    .reduce((sum, trx) => sum + trx.amount, 0);

  const savingsDeposits = filteredTransactions
    .filter((trx) => trx.type === "Savings Deposit")
    .reduce((sum, trx) => sum + trx.amount, 0);

  const savingsWithdrawals = filteredTransactions
    .filter((trx) => trx.type === "Savings Withdrawal")
    .reduce((sum, trx) => sum + trx.amount, 0);

  const totalTransactions = filteredTransactions.length;

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            My Reports
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Review your collection and savings transaction reports.
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-white hover:bg-emerald-700"
        >
          <Printer size={18} />
          Print Report
        </button>
      </div>

      {/* Date Filter */}
      <div className="card">
        <h2 className="mb-4 font-semibold text-gray-800">
          Filter Report
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="mb-1 block text-sm text-gray-600">
              Start Date
            </label>

            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-lg border border-gray-200 p-2.5 outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-gray-600">
              End Date
            </label>

            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-lg border border-gray-200 p-2.5 outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                setStartDate("");
                setEndDate("");
                setSearch("");
              }}
              className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-gray-600 hover:bg-gray-50"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

        <div className="card">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Loan Collection
            </p>
            <HandCoins className="text-emerald-600" size={22} />
          </div>

          <h2 className="mt-3 text-xl font-bold text-emerald-600">
            {formatMoney(loanCollection)}
          </h2>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Savings Deposits
            </p>
            <Wallet className="text-blue-600" size={22} />
          </div>

          <h2 className="mt-3 text-xl font-bold text-blue-600">
            {formatMoney(savingsDeposits)}
          </h2>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Savings Withdrawals
            </p>
            <TrendingUp className="text-red-500" size={22} />
          </div>

          <h2 className="mt-3 text-xl font-bold text-red-500">
            {formatMoney(savingsWithdrawals)}
          </h2>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Total Transactions
            </p>
            <FileBarChart className="text-purple-600" size={22} />
          </div>

          <h2 className="mt-3 text-xl font-bold text-gray-800">
            {totalTransactions}
          </h2>
        </div>

      </div>

      {/* Transaction History */}
      <div className="card">

        <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-lg font-semibold text-gray-800">
            Transaction Details
          </h2>

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search transactions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-64 rounded-lg border border-gray-200 py-2 pl-10 pr-3 outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Customer</th>
                <th>Transaction Type</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {filteredTransactions.map((trx) => (
                <tr key={trx.id}>
                  <td className="font-medium">
                    {trx.id}
                  </td>

                  <td>{trx.customer}</td>

                  <td>{trx.type}</td>

                  <td className="font-semibold">
                    {formatMoney(trx.amount)}
                  </td>

                  <td>{trx.method}</td>

                  <td>{trx.date}</td>
                </tr>
              ))}

              {filteredTransactions.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    className="py-10 text-center text-gray-500"
                  >
                    No transactions found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-sm text-gray-500">
          Showing {filteredTransactions.length} transactions
        </p>
      </div>

    </div>
  );
}