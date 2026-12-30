"use client";

import { useState } from "react";
import {
  Plus,
  Search,
  Wallet,
  ArrowDownCircle,
  ArrowUpCircle,
  X,
} from "lucide-react";

const initialTransactions = [
  {
    id: "SAV-001",
    customer: "Rahim Ahmed",
    customerId: "CUS-001",
    type: "Deposit",
    amount: 5000,
    date: "2026-11-01",
    method: "Cash",
  },
  {
    id: "SAV-002",
    customer: "Karim Uddin",
    customerId: "CUS-002",
    type: "Deposit",
    amount: 3000,
    date: "2026-11-02",
    method: "Bank",
  },
  {
    id: "SAV-003",
    customer: "Rahim Ahmed",
    customerId: "CUS-001",
    type: "Withdrawal",
    amount: 2000,
    date: "2026-11-03",
    method: "Cash",
  },
];

export default function SavingsPage() {
  const [transactions, setTransactions] = useState(
    initialTransactions
  );

  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    customerId: "",
    type: "Deposit",
    amount: "",
    date: "",
    method: "Cash",
    notes: "",
  });

  const customers = [
    { id: "CUS-001", name: "Rahim Ahmed" },
    { id: "CUS-002", name: "Karim Uddin" },
    { id: "CUS-003", name: "Abdul Hasan" },
  ];

  const selectedCustomer = customers.find(
    (customer) => customer.id === formData.customerId
  );

  const totalDeposits = transactions
    .filter((item) => item.type === "Deposit")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalWithdrawals = transactions
    .filter((item) => item.type === "Withdrawal")
    .reduce((sum, item) => sum + item.amount, 0);

  const totalBalance = totalDeposits - totalWithdrawals;

  const filteredTransactions = transactions.filter((item) =>
    `${item.id} ${item.customer} ${item.customerId}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const handleSubmit = (e) => {
    e.preventDefault();

    const amount = Number(formData.amount);

    if (!selectedCustomer || amount <= 0) {
      alert("Please enter valid information.");
      return;
    }

    const newTransaction = {
      id: `SAV-${String(transactions.length + 1).padStart(3, "0")}`,
      customer: selectedCustomer.name,
      customerId: selectedCustomer.id,
      type: formData.type,
      amount,
      date: formData.date,
      method: formData.method,
    };

    setTransactions((prev) => [
      newTransaction,
      ...prev,
    ]);

    setFormData({
      customerId: "",
      type: "Deposit",
      amount: "",
      date: "",
      method: "Cash",
      notes: "",
    });

    setShowModal(false);

    alert("Savings transaction recorded!");
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Savings Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage customer savings deposits and withdrawals.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-medium text-white hover:bg-emerald-700"
        >
          <Plus size={18} />
          New Transaction
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

        <SummaryCard
          title="Total Deposits"
          amount={totalDeposits}
          icon={<ArrowDownCircle size={22} />}
        />

        <SummaryCard
          title="Total Withdrawals"
          amount={totalWithdrawals}
          icon={<ArrowUpCircle size={22} />}
        />

        <SummaryCard
          title="Total Savings Balance"
          amount={totalBalance}
          icon={<Wallet size={22} />}
        />

      </div>

      {/* Transaction History */}
      <div className="overflow-hidden rounded-xl border bg-white">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">

          <h2 className="font-semibold text-slate-800">
            Savings Transactions
          </h2>

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-lg border py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
            />
          </div>

        </div>

        <div className="overflow-x-auto">

          <table className="w-full text-left text-sm">

            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4">Transaction ID</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Type</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Method</th>
              </tr>
            </thead>

            <tbody className="divide-y">

              {filteredTransactions.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">

                  <td className="px-5 py-4 font-medium">
                    {item.id}
                  </td>

                  <td className="px-5 py-4">
                    <p className="font-medium">{item.customer}</p>
                    <p className="text-xs text-slate-500">
                      {item.customerId}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        item.type === "Deposit"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {item.type}
                    </span>
                  </td>

                  <td className="px-5 py-4 font-semibold">
                    ৳{item.amount.toLocaleString("en-IN")}
                  </td>

                  <td className="px-5 py-4">
                    {item.date}
                  </td>

                  <td className="px-5 py-4">
                    {item.method}
                  </td>

                </tr>
              ))}

              {filteredTransactions.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    className="py-10 text-center text-slate-500"
                  >
                    No transactions found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>
      </div>

      {/* Transaction Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">

            <div className="mb-6 flex items-center justify-between">

              <h2 className="text-lg font-bold text-slate-800">
                New Savings Transaction
              </h2>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Customer */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Select Customer *
                </label>

                <select
                  required
                  value={formData.customerId}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      customerId: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:border-emerald-500"
                >
                  <option value="">Choose Customer</option>

                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} ({customer.id})
                    </option>
                  ))}

                </select>
              </div>

              {/* Transaction Type */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Transaction Type *
                </label>

                <select
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      type: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:border-emerald-500"
                >
                  <option value="Deposit">Deposit</option>
                  <option value="Withdrawal">Withdrawal</option>
                </select>
              </div>

              {/* Amount */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Amount (৳) *
                </label>

                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      amount: e.target.value,
                    })
                  }
                  placeholder="Enter amount"
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:border-emerald-500"
                />
              </div>

              {/* Date */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Transaction Date *
                </label>

                <input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      date: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:border-emerald-500"
                />
              </div>

              {/* Method */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Payment Method *
                </label>

                <select
                  value={formData.method}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      method: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:border-emerald-500"
                >
                  <option value="Cash">Cash</option>
                  <option value="Bank">Bank</option>
                  <option value="Mobile Banking">
                    Mobile Banking
                  </option>
                </select>
              </div>

              {/* Notes */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Notes
                </label>

                <textarea
                  rows="2"
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      notes: e.target.value,
                    })
                  }
                  placeholder="Additional information..."
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-lg bg-emerald-600 py-3 font-medium text-white hover:bg-emerald-700"
              >
                Confirm Transaction
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

function SummaryCard({ title, amount, icon }) {
  return (
    <div className="rounded-xl border bg-white p-5">

      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{title}</p>

        <div className="text-emerald-600">
          {icon}
        </div>
      </div>

      <h2 className="mt-3 text-2xl font-bold text-slate-800">
        ৳{amount.toLocaleString("en-IN")}
      </h2>

    </div>
  );
}