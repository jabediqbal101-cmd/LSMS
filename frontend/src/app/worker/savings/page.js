"use client";

import { useState } from "react";
import {
Search,
Plus,
X,
Wallet,
ArrowDownToLine,
ArrowUpFromLine,
} from "lucide-react";

const customers = [
{
id: "CUS-001",
name: "Rahim Ahmed",
phone: "01712345678",
},
{
id: "CUS-002",
name: "Karim Uddin",
phone: "01812345678",
},
{
id: "CUS-003",
name: "Abdul Hasan",
phone: "01912345678",
},
];

const initialTransactions = [
{
id: "SAV-001",
customerId: "CUS-001",
customer: "Rahim Ahmed",
type: "Deposit",
amount: 5000,
date: "2026-11-01",
method: "Cash",
},
{
id: "SAV-002",
customerId: "CUS-002",
customer: "Karim Uddin",
type: "Deposit",
amount: 3000,
date: "2026-11-02",
method: "Bank",
},
{
id: "SAV-003",
customerId: "CUS-001",
customer: "Rahim Ahmed",
type: "Withdrawal",
amount: 2000,
date: "2026-11-03",
method: "Cash",
},
{
id: "SAV-004",
customerId: "CUS-003",
customer: "Abdul Hasan",
type: "Deposit",
amount: 4000,
date: "2026-11-04",
method: "Mobile Banking",
},
];

const formatMoney = (amount) =>
`৳${amount.toLocaleString("en-BD")}`;

export default function WorkerSavingsPage() {
const [transactions, setTransactions] = useState(initialTransactions);
const [search, setSearch] = useState("");
const [showModal, setShowModal] = useState(false);
const [error, setError] = useState("");

const [form, setForm] = useState({
customerId: "",
type: "Deposit",
amount: "",
date: new Date().toISOString().split("T")[0],
method: "Cash",
notes: "",
});

const selectedCustomer = customers.find(
(customer) => customer.id === form.customerId
);

function getCustomerBalance(customerId) {
return transactions.reduce((balance, transaction) => {
if (transaction.customerId !== customerId) {
return balance;
}


  return transaction.type === "Deposit"
    ? balance + transaction.amount
    : balance - transaction.amount;
}, 0);


}

const totalDeposits = transactions
.filter((trx) => trx.type === "Deposit")
.reduce((sum, trx) => sum + trx.amount, 0);

const totalWithdrawals = transactions
.filter((trx) => trx.type === "Withdrawal")
.reduce((sum, trx) => sum + trx.amount, 0);

const totalBalance = totalDeposits - totalWithdrawals;

const filteredTransactions = transactions.filter((trx) => {
const query = search.toLowerCase();


return (
  trx.id.toLowerCase().includes(query) ||
  trx.customer.toLowerCase().includes(query) ||
  trx.customerId.toLowerCase().includes(query)
);


});

function handleSubmit(e) {
e.preventDefault();
setError("");


if (!selectedCustomer) {
  setError("Please select a customer.");
  return;
}

const amount = Number(form.amount);

if (!Number.isSafeInteger(amount) || amount <= 0) {
  setError("Enter a valid whole-number amount.");
  return;
}

const currentBalance = getCustomerBalance(form.customerId);

if (form.type === "Withdrawal" && amount > currentBalance) {
  setError(
    `Insufficient savings balance. Available: ${formatMoney(currentBalance)}`
  );
  return;
}

const newTransaction = {
  id: `SAV-${String(transactions.length + 1).padStart(3, "0")}`,
  customerId: selectedCustomer.id,
  customer: selectedCustomer.name,
  type: form.type,
  amount,
  date: form.date,
  method: form.method,
  notes: form.notes,
};

setTransactions((prev) => [newTransaction, ...prev]);

setForm({
  customerId: "",
  type: "Deposit",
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
        Savings Management
      </h1>

      <p className="mt-1 text-sm text-gray-500">
        Manage customer deposits and withdrawals.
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
      New Transaction
    </button>

  </div>

  {/* Summary Cards */}
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

    <div className="card">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Total Deposits
        </p>

        <ArrowDownToLine className="text-emerald-600" size={22} />
      </div>

      <h2 className="mt-3 text-2xl font-bold text-emerald-600">
        {formatMoney(totalDeposits)}
      </h2>
    </div>

    <div className="card">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Total Withdrawals
        </p>

        <ArrowUpFromLine className="text-red-500" size={22} />
      </div>

      <h2 className="mt-3 text-2xl font-bold text-red-500">
        {formatMoney(totalWithdrawals)}
      </h2>
    </div>

    <div className="card">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          Total Savings Balance
        </p>

        <Wallet className="text-blue-600" size={22} />
      </div>

      <h2 className="mt-3 text-2xl font-bold text-gray-800">
        {formatMoney(totalBalance)}
      </h2>
    </div>

  </div>

  {/* Customer Balances */}
  <div className="card">
    <h2 className="mb-4 text-lg font-semibold text-gray-800">
      Customer Savings Balances
    </h2>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

      {customers.map((customer) => (
        <div
          key={customer.id}
          className="rounded-lg border border-gray-200 p-4"
        >
          <p className="font-semibold text-gray-800">
            {customer.name}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            {customer.id} · {customer.phone}
          </p>

          <p className="mt-3 text-xl font-bold text-emerald-600">
            {formatMoney(getCustomerBalance(customer.id))}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Available Balance
          </p>
        </div>
      ))}

    </div>
  </div>

  {/* Transaction History */}
  <div className="card">

    <div className="mb-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

      <h2 className="text-lg font-semibold text-gray-800">
        Transaction History
      </h2>

      <div className="relative">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="text"
          placeholder="Search customer or transaction..."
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

              <td className="font-medium">
                {trx.id}
              </td>

              <td>{trx.customer}</td>

              <td>
                <span
                  className={`badge ${
                    trx.type === "Deposit"
                      ? "badge-success"
                      : "badge-danger"
                  }`}
                >
                  {trx.type}
                </span>
              </td>

              <td
                className={`font-semibold ${
                  trx.type === "Deposit"
                    ? "text-emerald-600"
                    : "text-red-500"
                }`}
              >
                {trx.type === "Deposit" ? "+" : "-"}
                {formatMoney(trx.amount)}
              </td>

              <td>{trx.method}</td>

              <td>{trx.date}</td>

            </tr>
          ))}

          {filteredTransactions.length === 0 && (
            <tr>
              <td colSpan="6" className="py-10 text-center text-gray-500">
                No transactions found.
              </td>
            </tr>
          )}

        </tbody>

      </table>
    </div>

  </div>

  {/* New Transaction Modal */}
  {showModal && (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

      <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">

        <div className="flex items-center justify-between border-b p-5">

          <div>
            <h2 className="text-lg font-bold text-gray-800">
              New Savings Transaction
            </h2>

            <p className="text-sm text-gray-500">
              Record a customer deposit or withdrawal.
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
              Select Customer
            </label>

            <select
              required
              value={form.customerId}
              onChange={(e) =>
                setForm({ ...form, customerId: e.target.value })
              }
              className="w-full rounded-lg border border-gray-200 p-3 outline-none focus:border-emerald-500"
            >
              <option value="">Choose a customer</option>

              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} ({customer.id})
                </option>
              ))}
            </select>
          </div>

          {selectedCustomer && (
            <div className="rounded-lg bg-emerald-50 p-3">
              <p className="text-sm text-gray-600">
                Current Savings Balance
              </p>

              <p className="mt-1 text-lg font-bold text-emerald-700">
                {formatMoney(getCustomerBalance(selectedCustomer.id))}
              </p>
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Transaction Type
            </label>

            <select
              value={form.type}
              onChange={(e) =>
                setForm({ ...form, type: e.target.value })
              }
              className="w-full rounded-lg border border-gray-200 p-3 outline-none focus:border-emerald-500"
            >
              <option value="Deposit">Deposit</option>
              <option value="Withdrawal">Withdrawal</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Amount (৳)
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
              Transaction Date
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
              placeholder="Transaction notes..."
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
              Save Transaction
            </button>

          </div>

        </form>

      </div>
    </div>
  )}

</div>


)};

