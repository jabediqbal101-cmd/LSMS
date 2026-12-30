"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

import {
  Search,
  Eye,
  Users,
  UserCheck,
  UserX,
  RefreshCw,
  Plus,
} from "lucide-react";

import apiRequest from "@/lib/api";

export default function WorkerCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchCustomers = useCallback(async (searchValue = "") => {
    try {
      setError("");

      const query = searchValue.trim()
        ? `?search=${encodeURIComponent(searchValue.trim())}`
        : "";

      const data = await apiRequest(`/customers${query}`);

      setCustomers(data.customers || []);
    } catch (err) {
      setError(err.message || "Failed to fetch customers");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCustomers(search);
    }, 400);

    return () => clearTimeout(timer);
  }, [search, fetchCustomers]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchCustomers(search);
  };

  const activeCustomers = customers.filter(
    (customer) => customer.status === "active"
  ).length;

  const inactiveCustomers = customers.filter(
    (customer) => customer.status === "inactive"
  ).length;

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            My Customers
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View and manage your assigned customers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">

          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <Link
            href="/worker/customers/new"
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Plus size={17} />
            Create Customer
          </Link>

        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Total Customers
              </p>

              <h2 className="mt-2 text-2xl font-bold text-gray-800">
                {customers.length}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Users size={23} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Active Customers
              </p>

              <h2 className="mt-2 text-2xl font-bold text-emerald-600">
                {activeCustomers}
              </h2>
            </div>

            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <UserCheck size={23} />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Inactive Customers
              </p>

              <h2 className="mt-2 text-2xl font-bold text-red-500">
                {inactiveCustomers}
              </h2>
            </div>

            <div className="rounded-xl bg-red-50 p-3 text-red-500">
              <UserX size={23} />
            </div>
          </div>
        </div>

      </div>

      {/* Customer Table */}
      <div className="card overflow-hidden">

        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          <h2 className="text-lg font-semibold text-gray-800">
            Assigned Customers
          </h2>

          <div className="relative w-full sm:w-72">

            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              placeholder="Search customers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-200 py-2 pl-10 pr-3 text-sm outline-none focus:border-emerald-500"
            />

          </div>

        </div>

        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">

          <table className="w-full text-left">

            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {loading && (
                <tr>
                  <td
                    colSpan="6"
                    className="py-10 text-center text-gray-500"
                  >
                    Loading customers...
                  </td>
                </tr>
              )}

              {!loading &&
                customers.map((customer) => (

                  <tr key={customer._id}>

                    <td>
                      <div>
                        <p className="font-medium text-gray-800">
                          {customer.name}
                        </p>

                        <p className="text-xs text-gray-500">
                          {customer.customerCode}
                        </p>
                      </div>
                    </td>

                    <td>{customer.phone || "N/A"}</td>

                    <td>{customer.address || "N/A"}</td>

                    <td>{formatDate(customer.createdAt)}</td>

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

                    <td>
                      <Link
                        href={`/worker/customers/${customer._id}`}
                        className="inline-flex rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        title="View Customer"
                      >
                        <Eye size={18} />
                      </Link>
                    </td>

                  </tr>

                ))}

              {!loading && !error && customers.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    className="py-10 text-center text-gray-500"
                  >
                    No assigned customers found.
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

        <div className="mt-4 border-t border-gray-100 pt-4 text-sm text-gray-500">
          Showing {customers.length} assigned customers
        </div>

      </div>

    </div>
  );
}