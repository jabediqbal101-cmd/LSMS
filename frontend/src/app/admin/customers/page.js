"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

import {
  Search,
  Plus,
  Eye,
  Users,
  RefreshCw,
  Power,
  UserRound,
} from "lucide-react";

import apiRequest from "@/lib/api";

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [totalCustomers, setTotalCustomers] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  // Fetch customers from MongoDB
  const fetchCustomers = useCallback(async (searchValue = "") => {
    try {
      setError("");

      const query = searchValue.trim()
        ? `?search=${encodeURIComponent(searchValue.trim())}`
        : "";

      const data = await apiRequest(`/customers${query}`);

      setCustomers(data.customers || []);
      setTotalCustomers(data.totalCustomers || 0);
    } catch (err) {
      setError(err.message || "Failed to fetch customers");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial fetch and search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCustomers(search);
    }, 400);

    return () => clearTimeout(timer);
  }, [search, fetchCustomers]);

  // Refresh customer list
  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchCustomers(search);
  };

  // Activate / Deactivate customer
  const handleStatusChange = async (customer) => {
    const newStatus =
      customer.status === "active" ? "inactive" : "active";

    const action =
      newStatus === "inactive" ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${customer.name}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(customer._id);
      setError("");

      await apiRequest(`/customers/${customer._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status: newStatus,
        }),
      });

      // Refetch populated customer data
      await fetchCustomers(search);
    } catch (err) {
      setError(err.message || "Failed to update customer status");
    } finally {
      setUpdatingId(null);
    }
  };

  // Get assigned worker name
  const getWorkerName = (customer) => {
    if (!customer.assignedWorker) {
      return "Unassigned";
    }

    if (typeof customer.assignedWorker === "object") {
      return customer.assignedWorker.name || "Unassigned";
    }

    return "Assigned";
  };

  return (
    <div>
      {/* Page Header */}
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Customers
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Manage all registered customers.
          </p>
        </div>

        <Link
          href="/admin/customers/add"
          className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <Plus size={18} />
          Add Customer
        </Link>
      </div>

      {/* Summary */}
      <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex items-center gap-4">
          <div className="rounded-lg bg-emerald-100 p-3 text-emerald-600">
            <Users size={25} />
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Total Customers
            </p>

            <h2 className="text-2xl font-bold text-slate-800">
              {totalCustomers}
            </h2>
          </div>
        </div>
      </div>

      {/* Customer Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {/* Table Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b p-5">
          <h2 className="font-semibold text-slate-800">
            Customer List
          </h2>

          <div className="flex flex-wrap items-center gap-3">
            {/* Search */}
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search customer..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 text-sm sm:w-64"
              />
            </div>

            {/* Refresh */}
            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-slate-600 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr>
                <th>Customer ID</th>
                <th>Name</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Assigned Worker</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {/* Loading */}
              {loading && (
                <tr>
                  <td
                    colSpan="7"
                    className="py-10 text-center text-gray-400"
                  >
                    Loading customers...
                  </td>
                </tr>
              )}

              {/* Customer Data */}
              {!loading &&
                customers.map((customer) => (
                  <tr key={customer._id}>
                    <td className="font-medium text-slate-700">
                      {customer.customerCode}
                    </td>

                    <td className="font-medium text-slate-800">
                      {customer.name}
                    </td>

                    <td>{customer.phone || "N/A"}</td>

                    <td>{customer.address || "N/A"}</td>

                    {/* Assigned Worker */}
                    <td>
                      <div className="flex items-center gap-2">
                        <UserRound
                          size={16}
                          className="text-gray-400"
                        />

                        <span
                          className={
                            customer.assignedWorker
                              ? "font-medium text-slate-700"
                              : "text-gray-400"
                          }
                        >
                          {getWorkerName(customer)}
                        </span>
                      </div>
                    </td>

                    {/* Status */}
                    <td>
                      <span
                        className={`badge ${
                          customer.status === "active"
                            ? "badge-success"
                            : "badge-danger"
                        }`}
                      >
                        {customer.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/customers/${customer._id}`}
                          title="View Customer"
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Eye size={18} />
                        </Link>

                        <button
                          onClick={() =>
                            handleStatusChange(customer)
                          }
                          disabled={updatingId === customer._id}
                          title={
                            customer.status === "active"
                              ? "Deactivate Customer"
                              : "Activate Customer"
                          }
                          className={`rounded-lg p-2 disabled:cursor-not-allowed disabled:opacity-50 ${
                            customer.status === "active"
                              ? "text-red-600 hover:bg-red-50"
                              : "text-emerald-600 hover:bg-emerald-50"
                          }`}
                        >
                          {updatingId === customer._id ? (
                            <RefreshCw
                              size={18}
                              className="animate-spin"
                            />
                          ) : (
                            <Power size={18} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

              {/* Empty State */}
              {!loading && !error && customers.length === 0 && (
                <tr>
                  <td
                    colSpan="7"
                    className="py-10 text-center text-gray-400"
                  >
                    No customers found.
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