"use client";

import { useState } from "react";
import {
  Plus,
  Search,
  CreditCard,
  X,
  CalendarDays,
} from "lucide-react";

const initialPayments = [
  {
    id: "PAY-001",
    customer: "Rahim Ahmed",
    loanId: "LN-001",
    amount: 10000,
    date: "2026-11-01",
    method: "Cash",
  },
  {
    id: "PAY-002",
    customer: "Karim Uddin",
    loanId: "LN-002",
    amount: 5000,
    date: "2026-11-02",
    method: "Bank",
  },
  {
    id: "PAY-003",
    customer: "Abdul Hasan",
    loanId: "LN-003",
    amount: 7000,
    date: "2026-11-03",
    method: "Cash",
  },
];

const loanOptions = [
  {
    id: "LN-001",
    customer: "Rahim Ahmed",
    outstanding: 35000,
  },
  {
    id: "LN-002",
    customer: "Karim Uddin",
    outstanding: 18000,
  },
];

export default function PaymentsPage() {
  const [payments, setPayments] = useState(initialPayments);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);

  const [formData, setFormData] = useState({
    loanId: "",
    amount: "",
    date: "",
    method: "Cash",
    notes: "",
  });

  const selectedLoan = loanOptions.find(
    (loan) => loan.id === formData.loanId
  );

  const totalCollection = payments.reduce(
    (sum, payment) => sum + payment.amount,
    0
  );

  const filteredPayments = payments.filter((payment) =>
    `${payment.id} ${payment.customer} ${payment.loanId}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const handleSubmit = (e) => {
    e.preventDefault();

    const amount = Number(formData.amount);

    if (!selectedLoan || amount <= 0) {
      alert("Please enter valid payment information.");
      return;
    }

    if (amount > selectedLoan.outstanding) {
      alert("Payment cannot exceed the outstanding amount.");
      return;
    }

    const newPayment = {
      id: `PAY-${String(payments.length + 1).padStart(3, "0")}`,
      customer: selectedLoan.customer,
      loanId: selectedLoan.id,
      amount,
      date: formData.date,
      method: formData.method,
    };

    setPayments((prev) => [newPayment, ...prev]);

    setFormData({
      loanId: "",
      amount: "",
      date: "",
      method: "Cash",
      notes: "",
    });

    setShowModal(false);
    alert("Payment recorded successfully!");
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Loan Payments
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage customer loan collections.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-medium text-white hover:bg-emerald-700"
        >
          <Plus size={18} />
          Record Payment
        </button>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2">

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Total Collection
            </p>
            <CreditCard className="text-emerald-600" size={22} />
          </div>

          <h2 className="mt-3 text-2xl font-bold text-slate-800">
            ৳{totalCollection.toLocaleString("en-IN")}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Total Payments
            </p>
            <CalendarDays className="text-blue-600" size={22} />
          </div>

          <h2 className="mt-3 text-2xl font-bold text-slate-800">
            {payments.length}
          </h2>
        </div>

      </div>

      {/* Payment Table */}
      <div className="overflow-hidden rounded-xl border bg-white">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-5">
          <h2 className="font-semibold text-slate-800">
            Payment History
          </h2>

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-3 text-slate-400"
            />

            <input
              type="text"
              placeholder="Search payments..."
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
                <th className="px-5 py-4">Payment ID</th>
                <th className="px-5 py-4">Customer</th>
                <th className="px-5 py-4">Loan ID</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Method</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {filteredPayments.map((payment) => (
                <tr key={payment.id} className="hover:bg-slate-50">

                  <td className="px-5 py-4 font-medium">
                    {payment.id}
                  </td>

                  <td className="px-5 py-4">
                    {payment.customer}
                  </td>

                  <td className="px-5 py-4">
                    {payment.loanId}
                  </td>

                  <td className="px-5 py-4 font-semibold text-emerald-700">
                    ৳{payment.amount.toLocaleString("en-IN")}
                  </td>

                  <td className="px-5 py-4">
                    {payment.date}
                  </td>

                  <td className="px-5 py-4">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs">
                      {payment.method}
                    </span>
                  </td>

                </tr>
              ))}

              {filteredPayments.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    className="py-10 text-center text-slate-500"
                  >
                    No payments found.
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>
      </div>

      {/* Payment Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">

            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-800">
                Record New Payment
              </h2>

              <button
                onClick={() => setShowModal(false)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Loan Selection */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Select Loan *
                </label>

                <select
                  required
                  value={formData.loanId}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      loanId: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:border-emerald-500"
                >
                  <option value="">Choose Loan</option>

                  {loanOptions.map((loan) => (
                    <option key={loan.id} value={loan.id}>
                      {loan.customer} - {loan.id}
                    </option>
                  ))}
                </select>
              </div>

              {/* Outstanding */}
              {selectedLoan && (
                <div className="rounded-lg bg-amber-50 p-3">
                  <p className="text-sm text-amber-700">
                    Current Outstanding
                  </p>
                  <p className="mt-1 font-bold text-amber-800">
                    ৳{selectedLoan.outstanding.toLocaleString("en-IN")}
                  </p>
                </div>
              )}

              {/* Amount */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Payment Amount (৳) *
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
                  placeholder="Enter payment amount"
                  className="w-full rounded-lg border px-4 py-3 outline-none focus:border-emerald-500"
                />
              </div>

              {/* Date */}
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Payment Date *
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
                Confirm Payment
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}