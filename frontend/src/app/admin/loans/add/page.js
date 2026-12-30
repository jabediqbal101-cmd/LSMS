
"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, HandCoins } from "lucide-react";

export default function AddLoanPage() {
  const [formData, setFormData] = useState({
    customerId: "",
    principal: "",
    disbursementDate: "",
    notes: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log("New Loan:", formData);

    alert("Loan form submitted successfully!");

    setFormData({
      customerId: "",
      principal: "",
      disbursementDate: "",
      notes: "",
    });
  };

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
            Create New Loan
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Register a new loan for a customer.
          </p>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

        <div className="mb-6 flex items-center gap-3 border-b pb-5">
          <div className="rounded-lg bg-emerald-100 p-3 text-emerald-700">
            <HandCoins size={24} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-800">
              Loan Information
            </h2>
            <p className="text-sm text-slate-500">
              Enter the loan details below.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Customer */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Select Customer *
            </label>

            <select
              name="customerId"
              value={formData.customerId}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
            >
              <option value="">Choose a customer</option>
              <option value="CUS-001">Rahim Ahmed (CUS-001)</option>
              <option value="CUS-002">Karim Uddin (CUS-002)</option>
              <option value="CUS-003">Abdul Hasan (CUS-003)</option>
            </select>
          </div>

          {/* Principal */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Loan Principal (৳) *
            </label>

            <input
              type="number"
              name="principal"
              value={formData.principal}
              onChange={handleChange}
              min="1"
              step="0.01"
              required
              placeholder="Enter loan amount"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
            />
          </div>

          {/* Date */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Disbursement Date *
            </label>

            <input
              type="date"
              name="disbursementDate"
              value={formData.disbursementDate}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Notes
            </label>

            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows="4"
              placeholder="Additional loan information..."
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 border-t pt-5">

            <Link
              href="/admin/loans"
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
            >
              Create Loan
            </button>

          </div>
        </form>
      </div>
    </div>
  );
}
