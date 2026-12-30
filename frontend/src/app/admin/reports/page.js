"use client";

import { useState } from "react";
import {
  FileBarChart,
  Download,
  Search,
  CalendarDays,
  TrendingUp,
  Wallet,
  HandCoins,
  CreditCard,
} from "lucide-react";

const transactions = [
  {
    id: "TRX-001",
    customer: "Rahim Ahmed",
    type: "Loan Payment",
    amount: 10000,
    date: "2026-11-01",
    method: "Cash",
  },
  {
    id: "TRX-002",
    customer: "Karim Uddin",
    type: "Savings Deposit",
    amount: 5000,
    date: "2026-11-02",
    method: "Bank",
  },
  {
    id: "TRX-003",
    customer: "Abdul Hasan",
    type: "Interest Added",
    amount: 2000,
    date: "2026-11-03",
    method: "Manual",
  },
  {
    id: "TRX-004",
    customer: "Rahim Ahmed",
    type: "Savings Withdrawal",
    amount: 3000,
    date: "2026-11-04",
    method: "Cash",
  },
  {
    id: "TRX-005",
    customer: "Karim Uddin",
    type: "Loan Disbursement",
    amount: 30000,
    date: "2026-11-05",
    method: "Bank",
  },
];

const summary = [
  {
    title: "Total Loan Disbursed",
    amount: 100000,
    icon: HandCoins,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    title: "Total Collection",
    amount: 45000,
    icon: TrendingUp,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    title: "Outstanding Loan",
    amount: 55000,
    icon: CreditCard,
    color: "text-orange-600",
    bg: "bg-orange-50",
  },
  {
    title: "Total Savings Balance",
    amount: 75000,
    icon: Wallet,
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
];

export default function ReportsPage() {
  const [startDate, setStartDate] = useState("2026-11-01");
  const [endDate, setEndDate] = useState("2026-11-30");
  const [search, setSearch] = useState("");

  const filteredTransactions = transactions.filter((trx) => {
    const matchesSearch = `${trx.id} ${trx.customer} ${trx.type}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesDate =
      trx.date >= startDate && trx.date <= endDate;

    return matchesSearch && matchesDate;
  });

  const formatMoney = (amount) =>
    `৳${amount.toLocaleString("en-BD")}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Financial Reports
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor loans, collections, savings and transactions.
          </p>
        </div>

        <button
          onClick={handlePrint}
          className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
        >
          <Download size={18} />
          Print Report
        </button>
      </div>

      {/* Date Filter */}
      <div className="card">
        <div className="mb-4 flex items-center gap-2">
          <CalendarDays size={19} className="text-emerald-600" />
          <h2 className="font-semibold text-gray-800">
            Filter Report
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="mb-1 block text-sm text-gray-600">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm text-gray-600">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={() => {
                setStartDate("");
                setEndDate("");
              }}
              className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              Clear Filter
            </button>
          </div>
        </div>
      </div>

      {/* Financial Summary */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Financial Overview
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {summary.map((item) => {
            const Icon = item.icon;

            return (
              <div className="card" key={item.title}>
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-500">
                    {item.title}
                  </p>

                  <div className={`rounded-lg p-3 ${item.bg}`}>
                    <Icon size={21} className={item.color} />
                  </div>
                </div>

                <h2 className="mt-4 text-2xl font-bold text-gray-800">
                  {formatMoney(item.amount)}
                </h2>
              </div>
            );
          })}
        </div>
      </div>

      {/* Transaction Report */}
      <div className="card overflow-hidden">
        <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-800">
              Transaction History
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Financial activities within the selected period.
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
                  <td className="font-medium text-gray-700">
                    {trx.id}
                  </td>

                  <td>{trx.customer}</td>

                  <td>
                    <span
                      className={`badge ${
                        trx.type === "Loan Payment"
                          ? "badge-success"
                          : trx.type === "Savings Withdrawal"
                          ? "badge-danger"
                          : "badge-warning"
                      }`}
                    >
                      {trx.type}
                    </span>
                  </td>

                  <td className="font-semibold text-gray-800">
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

        <div className="mt-4 border-t border-gray-100 pt-4 text-sm text-gray-500">
          Showing {filteredTransactions.length} transactions
        </div>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          aside,
          nav,
          button,
          input {
            display: none !important;
          }

          body {
            background: white !important;
          }

          .card {
            box-shadow: none !important;
            break-inside: avoid;
          }
        }
      `}</style>
    </div>
  );
}