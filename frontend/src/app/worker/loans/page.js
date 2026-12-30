"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Search, Plus } from "lucide-react";
import apiRequest from "@/lib/api";

const money = (n) => `৳${Number(n || 0).toLocaleString("en-BD")}`;
const field = "w-full rounded-lg border border-gray-200 px-3 py-2";

async function fetchAll(path, key) {
  const items = [];
  let page = 1;
  let pages = 1;
  do {
    const data = await apiRequest(`${path}?limit=100&page=${page}`);
    items.push(...data[key]);
    pages = data.totalPages;
    page += 1;
  } while (page <= pages);
  return items;
}

export default function WorkerLoansPage() {
  const [loans, setLoans] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      Promise.all([fetchAll("/loans", "loans"), fetchAll("/customers", "customers")])
        .then(([loanList, customerList]) => {
          setLoans(loanList);
          setCustomers(customerList.filter((c) => c.status === "active"));
          setError("");
        })
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false)),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  const openForm = () => {
    setError("");
    setForm({
      customer: "",
      principalAmount: "",
      disbursementDate: new Date().toLocaleDateString("en-CA"),
      notes: "",
    });
  };

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      await apiRequest("/loans", { method: "POST", body: JSON.stringify(form) });
      setForm(null);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const term = search.toLowerCase();
  const rows = loans.filter(
    (l) =>
      (status === "all" || l.status === status) &&
      `${l.loanCode} ${l.customer?.name} ${l.customer?.phone}`.toLowerCase().includes(term)
  );
  const valid = loans.filter((l) => l.status !== "cancelled");
  const sum = (key) => valid.reduce((total, l) => total + l[key], 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">My Loans</h1>
          <p className="mt-1 text-sm text-gray-500">Loans of your assigned customers.</p>
        </div>
        <button
          onClick={openForm}
          className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white"
        >
          <Plus size={17} /> Add Loan
        </button>
      </div>

      {error && !form && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          ["Total Loans", loans.length],
          ["Total Principal", money(sum("principalAmount"))],
          ["Total Outstanding", money(sum("outstandingAmount"))],
        ].map(([label, value]) => (
          <div className="card" key={label}>
            <p className="text-sm text-gray-500">{label}</p>
            <h2 className="mt-3 text-2xl font-bold text-gray-800">{value}</h2>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-3 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search loan or customer..."
              className="rounded-lg border border-gray-200 py-2 pl-10 pr-3"
            />
          </div>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-lg border border-gray-200 px-3 py-2"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                {["Loan ID", "Customer", "Principal", "Interest", "Paid", "Outstanding", "Date", "Status"].map(
                  (h) => <th key={h}>{h}</th>
                )}
              </tr>
            </thead>
            <tbody>
              {rows.map((l) => (
                <tr key={l._id}>
                  <td>{l.loanCode}</td>
                  <td>
                    <Link href={`/worker/customers/${l.customer?._id}`} className="font-medium text-blue-600">
                      {l.customer?.name}
                    </Link>
                  </td>
                  <td>{money(l.principalAmount)}</td>
                  <td>{money(l.totalInterest)}</td>
                  <td>{money(l.totalPaid)}</td>
                  <td>{money(l.outstandingAmount)}</td>
                  <td>{new Date(l.disbursementDate).toLocaleDateString("en-GB")}</td>
                  <td className="capitalize">{l.status}</td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan="8">{loading ? "Loading..." : "No loans found."}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={submit} className="w-full max-w-md space-y-4 rounded-xl bg-white p-6">
            <h2 className="text-xl font-bold text-gray-800">Add Loan</h2>
            {error && <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</div>}
            <label className="block">
              Customer
              <select name="customer" value={form.customer} onChange={change} required className={field}>
                <option value="">Select customer</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.customerCode})
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              Principal Amount (৳)
              <input type="number" name="principalAmount" min="1" step="0.01" value={form.principalAmount} onChange={change} required className={field} />
            </label>
            <label className="block">
              Disbursement Date
              <input type="date" name="disbursementDate" value={form.disbursementDate} onChange={change} required className={field} />
            </label>
            <label className="block">
              Notes
              <textarea name="notes" maxLength={500} value={form.notes} onChange={change} className={field} />
            </label>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setForm(null)} className="rounded-lg border border-gray-200 px-4 py-2">
                Cancel
              </button>
              <button disabled={saving} className="rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white">
                {saving ? "Saving..." : "Save Loan"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}