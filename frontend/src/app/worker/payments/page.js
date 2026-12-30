"use client";

import { useState } from "react";
import {
Search,
Plus,
X,
Wallet,
HandCoins,
CalendarDays,
} from "lucide-react";

const initialPayments = [
{
id: "PAY-001",
loanId: "LN-001",
customerId: "CUS-001",
customer: "Rahim Ahmed",
amount: 10000,
date: "2026-11-05",
method: "Cash",
},
{
id: "PAY-002",
loanId: "LN-002",
customerId: "CUS-002",
customer: "Karim Uddin",
amount: 5000,
date: "2026-11-04",
method: "Bank",
},
{
id: "PAY-003",
loanId: "LN-001",
customerId: "CUS-001",
customer: "Rahim Ahmed",
amount: 5000,
date: "2026-11-03",
method: "Mobile Banking",
},
];

const loanOptions = [
{
id: "LN-001",
customerId: "CUS-001",
customer: "Rahim Ahmed",
outstanding: 35000,
},
{
id: "LN-002",
customerId: "CUS-002",
customer: "Karim Uddin",
outstanding: 18000,
},
{
id: "LN-004",
customerId: "CUS-001",
customer: "Rahim Ahmed",
outstanding: 23000,
},
];

const formatMoney = (amount) =>
`৳${amount.toLocaleString("en-BD")}`;

export default function WorkerPaymentsPage() {
const [payments, setPayments] = useState(initialPayments);
const [search, setSearch] = useState("");
const [showModal, setShowModal] = useState(false);
const [error, setError] = useState("");

const [form, setForm] = useState({
loanId: "",
amount: "",
date: new Date().toISOString().split("T")[0],
method: "Cash",
notes: "",
});

const selectedLoan = loanOptions.find(
(loan) => loan.id === form.loanId
);

const filteredPayments = payments.filter((payment) => {
const query = search.toLowerCase();


return (
  payment.id.toLowerCase().includes(query) ||
  payment.loanId.toLowerCase().includes(query) ||
  payment.customer.toLowerCase().includes(query)
);


});

const totalCollection = payments.reduce(
(sum, payment) => sum + payment.amount,
0
);

const today = new Date().toISOString().split("T")[0];

const todayCollection = payments
.filter((payment) => payment.date === today)
.reduce((sum, payment) => sum + payment.amount, 0);

function handleSubmit(e) {
e.preventDefault();
setError("");


if (!selectedLoan) {
  setError("Please select a loan.");
  return;
}

const amount = Number(form.amount);

if (!Number.isSafeInteger(amount) || amount <= 0) {
  setError("Enter a valid whole-number amount.");
  return;
}

const alreadyPaid = payments
  .filter((payment) => payment.loanId === form.loanId)
  .reduce((sum, payment) => sum + payment.amount, 0);

const currentOutstanding = Math.max(
  0,
  selectedLoan.outstanding - alreadyPaid
);

if (amount > currentOutstanding) {
  setError(
    `Maximum payable amount is ${formatMoney(currentOutstanding)}.`
  );
  return;
}

const newPayment = {
  id: `PAY-${String(payments.length + 1).padStart(3, "0")}`,
  loanId: selectedLoan.id,
  customerId: selectedLoan.customerId,
  customer: selectedLoan.customer,
  amount,
  date: form.date,
  method: form.method,
  notes: form.notes,
};

setPayments((prev) => [newPayment, ...prev]);

setForm({
  loanId: "",
  amount: "",
  date: new Date().toISOString().split("T")[0],
  method: "Cash",
  notes: "",
});

setShowModal(false);


}

return ( <div className="space-y-6">


  {/* Header */}
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

    <div>
      <h1 className="text-2xl font-bold text-gray-800">
        Loan Collection
      </h1>

      <p className="mt-1 text-sm text-gray-500">
        Collect and manage customer loan payments.
      </p>
    </div>

    <button
      onClick={() => {
        setError("");
        setShowModal(true);
      }}
      className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 font-medium text-white hover:bg-emerald-700"
    >
      <Plus size={18} />
      Record Payment
    </button>

  </div>

  {/* Summary */}
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

    <div className="card">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Total Collection
        </p>

        <HandCoins className="text-emerald-600" size={22} />
      </div>

      <h2 className="mt-3 text-2xl font-bold text-gray-800">
        {formatMoney(totalCollection)}
      </h2>
    </div>

    <div className="card">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Todays Collection
        </p>

        <CalendarDays className="text-blue-600" size={22} />
      </div>

      <h2 className="mt-3 text-2xl font-bold text-emerald-600">
        {formatMoney(todayCollection)}
      </h2>
    </div>

  </div>

  {/* Payment History */}
  <div className="card">

    <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

      <h2 className="text-lg font-semibold text-gray-800">
        Payment History
      </h2>

      <div className="relative">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="text"
          placeholder="Search payment or customer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-72 rounded-lg border border-gray-200 py-2 pl-10 pr-3 outline-none focus:border-emerald-500"
        />
      </div>

    </div>

    <div className="overflow-x-auto">
      <table className="w-full text-left">

        <thead>
          <tr>
            <th>Payment ID</th>
            <th>Customer</th>
            <th>Loan ID</th>
            <th>Amount</th>
            <th>Method</th>
            <th>Date</th>
          </tr>
        </thead>

        <tbody>
          {filteredPayments.map((payment) => (
            <tr key={payment.id}>

              <td className="font-medium">
                {payment.id}
              </td>

              <td>{payment.customer}</td>

              <td>{payment.loanId}</td>

              <td className="font-semibold text-emerald-600">
                {formatMoney(payment.amount)}
              </td>

              <td>{payment.method}</td>

              <td>{payment.date}</td>

            </tr>
          ))}

          {filteredPayments.length === 0 && (
            <tr>
              <td colSpan="6" className="py-10 text-center text-gray-500">
                No payments found.
              </td>
            </tr>
          )}

        </tbody>

      </table>
    </div>

  </div>

  {/* New Payment Modal */}
  {showModal && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

      <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">

        <div className="flex items-center justify-between border-b p-5">

          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Record Loan Payment
            </h2>

            <p className="text-sm text-gray-500">
              Enter the payment information.
            </p>
          </div>

          <button
            onClick={() => setShowModal(false)}
            className="text-gray-500 hover:text-red-500"
          >
            <X size={22} />
          </button>

        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">

          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Select Loan
            </label>

            <select
              required
              value={form.loanId}
              onChange={(e) =>
                setForm({ ...form, loanId: e.target.value })
              }
              className="w-full rounded-lg border border-gray-200 p-3 outline-none focus:border-emerald-500"
            >
              <option value="">Choose a loan</option>

              {loanOptions.map((loan) => {
                const alreadyPaid = payments
                  .filter((payment) => payment.loanId === loan.id)
                  .reduce((sum, payment) => sum + payment.amount, 0);

                const remaining = Math.max(
                  0,
                  loan.outstanding - alreadyPaid
                );

                return (
                  <option
                    key={loan.id}
                    value={loan.id}
                    disabled={remaining === 0}
                  >
                    {loan.id} - {loan.customer} - Remaining: {formatMoney(remaining)}
                  </option>
                );
              })}
            </select>
          </div>

          {selectedLoan && (
            <div className="rounded-lg bg-emerald-50 p-3">
              <p className="text-sm text-gray-600">
                Current Outstanding
              </p>

              <p className="mt-1 text-lg font-bold text-emerald-700">
                {formatMoney(
                  Math.max(
                    0,
                    selectedLoan.outstanding -
                      payments
                        .filter((payment) => payment.loanId === selectedLoan.id)
                        .reduce((sum, payment) => sum + payment.amount, 0)
                  )
                )}
              </p>
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Payment Amount (৳)
            </label>

            <input
              type="number"
              min="1"
              step="1"
              required
              value={form.amount}
              onChange={(e) =>
                setForm({ ...form, amount: e.target.value })
              }
              placeholder="Enter amount"
              className="w-full rounded-lg border border-gray-200 p-3 outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Payment Date
            </label>

            <input
              type="date"
              required
              value={form.date}
              onChange={(e) =>
                setForm({ ...form, date: e.target.value })
              }
              className="w-full rounded-lg border border-gray-200 p-3 outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Payment Method
            </label>

            <select
              value={form.method}
              onChange={(e) =>
                setForm({ ...form, method: e.target.value })
              }
              className="w-full rounded-lg border border-gray-200 p-3 outline-none focus:border-emerald-500"
            >
              <option>Cash</option>
              <option>Bank</option>
              <option>Mobile Banking</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Notes (Optional)
            </label>

            <textarea
              rows="2"
              value={form.notes}
              onChange={(e) =>
                setForm({ ...form, notes: e.target.value })
              }
              placeholder="Payment notes..."
              className="w-full rounded-lg border border-gray-200 p-3 outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex justify-end gap-3 border-t pt-4">

            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="rounded-lg border px-4 py-2 text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-5 py-2 font-medium text-white hover:bg-emerald-700"
            >
              Save Payment
            </button>

          </div>

        </form>

      </div>
    </div>
  )}

</div>


);
}
