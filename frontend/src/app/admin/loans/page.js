"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Plus, Eye, Wallet } from "lucide-react";

const loans = [
  {
    id: "LN-001",
    customer: "Rahim Ahmed",
    phone: "01712345678",
    principal: 50000,
    interest: 5000,
    paid: 20000,
    outstanding: 35000,
    status: "Active",
  },
  {
    id: "LN-002",
    customer: "Karim Uddin",
    phone: "01812345678",
    principal: 30000,
    interest: 3000,
    paid: 15000,
    outstanding: 18000,
    status: "Active",
  },
  {
    id: "LN-003",
    customer: "Abdul Hasan",
    phone: "01912345678",
    principal: 20000,
    interest: 2000,
    paid: 22000,
    outstanding: 0,
    status: "Completed",
  },
];

const money = (amount) =>
  `৳ ${amount.toLocaleString("en-BD")}`;

export default function LoansPage() {
  const [search, setSearch] = useState("");

  const filteredLoans = loans.filter((loan) =>
    `${loan.id} ${loan.customer} ${loan.phone}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div>
      {/* Header */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Loan Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage customer loans and outstanding balances.
          </p>
        </div>

        <Link
          href="/admin/loans/add"
          className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <Plus size={18} />
          Create Loan
        </Link>
      </div>

      {/* Summary */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card">
          <p className="text-sm text-gray-500">Total Loans</p>
          <h2 className="mt-2 text-2xl font-bold">3</h2>
        </div>

        <div className="card">
          <p className="text-sm text-gray-500">Total Principal</p>
          <h2 className="mt-2 text-2xl font-bold">
            {money(100000)}
          </h2>
        </div>

        <div className="card">
          <p className="text-sm text-gray-500">Outstanding</p>
          <h2 className="mt-2 text-2xl font-bold text-red-600">
            {money(53000)}
          </h2>
        </div>
      </div>

      {/* Loan Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b p-5">
          <div className="flex items-center gap-2">
            <Wallet size={20} className="text-emerald-600" />
            <h2 className="font-semibold text-slate-800">
              Loan Records
            </h2>
          </div>

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search loan or customer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 text-sm sm:w-72"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Loan ID</th>
                <th>Customer</th>
                <th>Principal</th>
                <th>Interest</th>
                <th>Paid</th>
                <th>Outstanding</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredLoans.map((loan) => (
                <tr key={loan.id}>
                  <td className="font-medium">{loan.id}</td>

                  <td>
                    <p className="font-medium text-slate-800">
                      {loan.customer}
                    </p>
                    <p className="text-xs text-gray-500">
                      {loan.phone}
                    </p>
                  </td>

                  <td>{money(loan.principal)}</td>
                  <td>{money(loan.interest)}</td>
                  <td>{money(loan.paid)}</td>

                  <td className="font-semibold text-slate-800">
                    {money(loan.outstanding)}
                  </td>

                  <td>
                    <span
                      className={`badge ${
                        loan.status === "Active"
                          ? "badge-success"
                          : "badge-warning"
                      }`}
                    >
                      {loan.status}
                    </span>
                  </td>

                  <td>
                   <Link
  href={`/admin/loans/${loan.id}`}
  className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
>
  <Eye size={18} />
</Link>
                  </td>
                </tr>
              ))}

              {filteredLoans.length === 0 && (
                <tr>
                  <td colSpan="8" className="py-10 text-center text-gray-400">
                    No loans found.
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