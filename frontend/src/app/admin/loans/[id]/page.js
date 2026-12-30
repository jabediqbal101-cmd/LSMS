
"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Plus,
  HandCoins,
  CalendarDays,
} from "lucide-react";

export default function LoanDetailsPage() {
  const { id } = useParams();

  const [interestAmount, setInterestAmount] = useState("");
  const [interestDate, setInterestDate] = useState("");
  const [description, setDescription] = useState("");

  // Demo Loan Data
  const [loan, setLoan] = useState({
    id: "LN-001",
    customer: "Rahim Ahmed",
    customerId: "CUS-001",
    principal: 50000,
    paid: 20000,
    status: "Active",
    date: "2026-01-01",
    interestHistory: [
      {
        amount: 2000,
        date: "2026-02-01",
        description: "First interest",
      },
      {
        amount: 3000,
        date: "2026-03-01",
        description: "Second interest",
      },
    ],
  });

  const totalInterest = loan.interestHistory.reduce(
    (sum, item) => sum + item.amount,
    0
  );

  const totalPayable = loan.principal + totalInterest;
  const outstanding = totalPayable - loan.paid;

  const handleAddInterest = (e) => {
    e.preventDefault();

    const amount = Number(interestAmount);

    if (!amount || amount <= 0) {
      alert("Enter a valid interest amount");
      return;
    }

    const newInterest = {
      amount,
      date: interestDate,
      description: description || "Manual interest added",
    };

    setLoan((prev) => ({
      ...prev,
      interestHistory: [...prev.interestHistory, newInterest],
    }));

    setInterestAmount("");
    setInterestDate("");
    setDescription("");

    alert("Interest added successfully!");
  };

  if (id !== loan.id) {
    return (
      <div className="rounded-xl bg-white p-8 text-center">
        Loan not found.
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/admin/loans"
          className="rounded-lg border bg-white p-2 hover:bg-slate-50"
        >
          <ArrowLeft size={20} />
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Loan Details
          </h1>
          <p className="text-sm text-slate-500">
            Loan ID: {loan.id}
          </p>
        </div>
      </div>

      {/* Customer Information */}
      <div className="rounded-xl border bg-white p-6">
        <h2 className="mb-4 font-semibold text-slate-800">
          Customer Information
        </h2>

        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <p className="text-sm text-slate-500">Customer Name</p>
            <p className="mt-1 font-semibold">{loan.customer}</p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Customer ID</p>
            <p className="mt-1 font-semibold">{loan.customerId}</p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Loan Status</p>
            <span className="mt-1 inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
              {loan.status}
            </span>
          </div>
        </div>
      </div>

      {/* Loan Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

        <SummaryCard
          title="Principal"
          amount={loan.principal}
        />

        <SummaryCard
          title="Total Interest"
          amount={totalInterest}
        />

        <SummaryCard
          title="Total Paid"
          amount={loan.paid}
        />

        <SummaryCard
          title="Outstanding"
          amount={outstanding}
        />

      </div>

      {/* Interest Management */}
      <div className="grid gap-6 lg:grid-cols-2">

        {/* Add Interest Form */}
        <div className="rounded-xl border bg-white p-6">

          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-emerald-100 p-3 text-emerald-700">
              <Plus size={22} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-800">
                Add Interest
              </h2>
              <p className="text-sm text-slate-500">
                Manually add interest to this loan.
              </p>
            </div>
          </div>

          <form onSubmit={handleAddInterest} className="space-y-4">

            <div>
              <label className="mb-2 block text-sm font-medium">
                Interest Amount (৳) *
              </label>

              <input
                type="number"
                min="0.01"
                step="0.01"
                required
                value={interestAmount}
                onChange={(e) => setInterestAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full rounded-lg border px-4 py-3 outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Date *
              </label>

              <input
                type="date"
                required
                value={interestDate}
                onChange={(e) => setInterestDate(e.target.value)}
                className="w-full rounded-lg border px-4 py-3 outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Description
              </label>

              <textarea
                rows="3"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter description..."
                className="w-full rounded-lg border px-4 py-3 outline-none focus:border-emerald-500"
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 font-medium text-white hover:bg-emerald-700"
            >
              <Plus size={18} />
              Add Interest
            </button>

          </form>
        </div>

        {/* Interest History */}
        <div className="rounded-xl border bg-white p-6">

          <h2 className="mb-5 font-semibold text-slate-800">
            Interest History
          </h2>

          <div className="mb-4 rounded-lg bg-emerald-50 p-4">
            <p className="text-sm text-emerald-700">
              Total Interest
            </p>

            <h3 className="mt-1 text-2xl font-bold text-emerald-800">
              ৳{totalInterest.toLocaleString("en-IN")}
            </h3>
          </div>

          <div className="space-y-3">

            {loan.interestHistory.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-500">
                No interest records found.
              </p>
            ) : (
              loan.interestHistory.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-slate-100 p-2">
                      <CalendarDays size={18} />
                    </div>

                    <div>
                      <p className="font-medium text-slate-800">
                        {item.description}
                      </p>

                      <p className="text-xs text-slate-500">
                        {item.date}
                      </p>
                    </div>
                  </div>

                  <p className="font-semibold text-emerald-700">
                    ৳{item.amount.toLocaleString("en-IN")}
                  </p>
                </div>
              ))
            )}

          </div>
        </div>

      </div>

    </div>
  );
}

function SummaryCard({ title, amount }) {
  return (
    <div className="rounded-xl border bg-white p-5">
      <p className="text-sm text-slate-500">{title}</p>

      <h2 className="mt-2 text-2xl font-bold text-slate-800">
        ৳{amount.toLocaleString("en-IN")}
      </h2>
    </div>
  );
}

