"use client";

import { useState } from "react";
import Link from "next/link";
import {
Search,
Eye,
HandCoins,
Wallet,
CreditCard,
} from "lucide-react";

const initialLoans = [
{
id: "LN-001",
customerId: "CUS-001",
customer: "Rahim Ahmed",
phone: "01712345678",
principal: 50000,
interest: 5000,
paid: 20000,
outstanding: 35000,
date: "01 Jan 2026",
status: "Active",
},
{
id: "LN-002",
customerId: "CUS-002",
customer: "Karim Uddin",
phone: "01812345678",
principal: 30000,
interest: 3000,
paid: 15000,
outstanding: 18000,
date: "05 Feb 2026",
status: "Active",
},
{
id: "LN-003",
customerId: "CUS-003",
customer: "Abdul Hasan",
phone: "01912345678",
principal: 20000,
interest: 2000,
paid: 22000,
outstanding: 0,
date: "10 Mar 2026",
status: "Completed",
},
{
id: "LN-004",
customerId: "CUS-001",
customer: "Rahim Ahmed",
phone: "01712345678",
principal: 30000,
interest: 3000,
paid: 10000,
outstanding: 23000,
date: "15 Mar 2026",
status: "Active",
},
];

const formatMoney = (amount) =>
`৳${amount.toLocaleString("en-BD")}`;

export default function WorkerLoansPage() {
const [loans] = useState(initialLoans);
const [search, setSearch] = useState("");
const [statusFilter, setStatusFilter] = useState("All");

const filteredLoans = loans.filter((loan) => {
const matchesSearch =
loan.id.toLowerCase().includes(search.toLowerCase()) ||
loan.customer.toLowerCase().includes(search.toLowerCase()) ||
loan.phone.includes(search);

const matchesStatus =
  statusFilter === "All" || loan.status === statusFilter;

return matchesSearch && matchesStatus;


});

const totalPrincipal = loans.reduce(
(sum, loan) => sum + loan.principal,
0
);

const totalOutstanding = loans.reduce(
(sum, loan) => sum + loan.outstanding,
0
);

return ( <div className="space-y-6">

```
  {/* Header */}
  <div>
    <h1 className="text-2xl font-bold text-gray-800">
      My Loans
    </h1>

    <p className="mt-1 text-sm text-gray-500">
      View loans of your assigned customers.
    </p>
  </div>

  {/* Summary Cards */}
  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">

    <div className="card">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">Total Loans</p>
        <CreditCard className="text-blue-600" size={22} />
      </div>

      <h2 className="mt-3 text-2xl font-bold text-gray-800">
        {loans.length}
      </h2>
    </div>

    <div className="card">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">Total Principal</p>
        <HandCoins className="text-emerald-600" size={22} />
      </div>

      <h2 className="mt-3 text-2xl font-bold text-gray-800">
        {formatMoney(totalPrincipal)}
      </h2>
    </div>

    <div className="card">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">Total Outstanding</p>
        <Wallet className="text-red-500" size={22} />
      </div>

      <h2 className="mt-3 text-2xl font-bold text-red-500">
        {formatMoney(totalOutstanding)}
      </h2>
    </div>

  </div>

  {/* Loan Table */}
  <div className="card">

    <div className="mb-5 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">

      <h2 className="text-lg font-semibold text-gray-800">
        Loan Records
      </h2>

      <div className="flex flex-col sm:flex-row gap-3">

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
            className="w-full sm:w-64 rounded-lg border border-gray-200 py-2 pl-10 pr-3 outline-none focus:border-emerald-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-gray-200 px-3 py-2 outline-none focus:border-emerald-500"
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Completed">Completed</option>
        </select>

      </div>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full text-left">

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

              <td className="font-medium">
                {loan.id}
              </td>

              <td>
                <div className="font-medium text-gray-800">
                  {loan.customer}
                </div>

                <div className="text-xs text-gray-500">
                  {loan.phone}
                </div>
              </td>

              <td>{formatMoney(loan.principal)}</td>

              <td>{formatMoney(loan.interest)}</td>

              <td className="text-emerald-600">
                {formatMoney(loan.paid)}
              </td>

              <td className="font-semibold">
                {formatMoney(loan.outstanding)}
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
                  href={`/worker/customers/${loan.customerId}`}
                  className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700"
                >
                  <Eye size={17} />
                  View
                </Link>
              </td>

            </tr>
          ))}

          {filteredLoans.length === 0 && (
            <tr>
              <td colSpan="8" className="py-10 text-center text-gray-500">
                No loans found.
              </td>
            </tr>
          )}

        </tbody>
      </table>
    </div>

    <p className="mt-4 text-sm text-gray-500">
      Showing {filteredLoans.length} of {loans.length} loans
    </p>

  </div>

</div>
)}
