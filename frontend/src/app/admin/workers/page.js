"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Search,
  Eye,
  UserCog,
  X,
  RefreshCw,
  Power,
} from "lucide-react";

import apiRequest from "@/lib/api";

export default function WorkersPage() {
  const [workers, setWorkers] = useState([]);
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [selectedWorker, setSelectedWorker] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  // Normalize worker ID
  const getWorkerId = (worker) => {
    return worker?._id || worker?.id || "";
  };

  // Fetch workers
  const fetchWorkers = useCallback(async () => {
    try {
      const data = await apiRequest("/workers");

      const workerList = (data.workers || []).map((worker) => ({
        ...worker,
        _id: getWorkerId(worker),
      }));

      setWorkers(workerList);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to fetch workers");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial API request
  useEffect(() => {
    let ignore = false;

    const loadWorkers = async () => {
      try {
        const data = await apiRequest("/workers");

        if (!ignore) {
          const workerList = (data.workers || []).map((worker) => ({
            ...worker,
            _id: getWorkerId(worker),
          }));

          setWorkers(workerList);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to fetch workers");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadWorkers();

    return () => {
      ignore = true;
    };
  }, []);

  // Search
  const filteredWorkers = workers.filter((worker) =>
    `${worker.name || ""} ${worker.phone || ""} ${worker.email || ""} ${worker._id || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Statistics
  const activeWorkers = workers.filter(
    (worker) => worker.status === "active"
  ).length;

  const inactiveWorkers = workers.length - activeWorkers;

  // Form input
  const handleChange = (e) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  // Reset form
  const resetForm = () => {
    setForm({
      name: "",
      phone: "",
      email: "",
      password: "",
      confirmPassword: "",
    });

    setFormError("");
  };

  // Create Worker
  const handleSubmit = async (e) => {
    e.preventDefault();

    setFormError("");

    if (form.password.length < 8) {
      setFormError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }

    try {
      setSubmitting(true);

      await apiRequest("/workers", {
        method: "POST",
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
        }),
      });

      // Fetch updated worker list from MongoDB
      await fetchWorkers();

      resetForm();
      setShowModal(false);

      alert("Worker account created successfully!");
    } catch (err) {
      setFormError(err.message || "Failed to create worker");
    } finally {
      setSubmitting(false);
    }
  };

  // Activate / Deactivate
  const toggleStatus = async (worker) => {
    const workerId = getWorkerId(worker);

    if (!workerId) {
      setError("Worker ID is missing. Please refresh the page.");
      return;
    }

    const newStatus =
      worker.status === "active" ? "inactive" : "active";

    const action =
      newStatus === "inactive" ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${worker.name}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(workerId);

      await apiRequest(`/workers/${workerId}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status: newStatus,
        }),
      });

      await fetchWorkers();

      setError("");
    } catch (err) {
      setError(err.message || "Failed to update worker status");
    } finally {
      setUpdatingId(null);
    }
  };

  // Refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchWorkers();
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Workers Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your organizations workers and accounts.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
        >
          <Plus size={18} />
          Add Worker
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        <div className="card">
          <p className="text-sm text-gray-500">Total Workers</p>
          <h2 className="mt-2 text-2xl font-bold text-gray-800">
            {workers.length}
          </h2>
        </div>

        <div className="card">
          <p className="text-sm text-gray-500">Active Workers</p>
          <h2 className="mt-2 text-2xl font-bold text-emerald-600">
            {activeWorkers}
          </h2>
        </div>

        <div className="card">
          <p className="text-sm text-gray-500">Inactive Workers</p>
          <h2 className="mt-2 text-2xl font-bold text-red-500">
            {inactiveWorkers}
          </h2>
        </div>

      </div>

      {/* Worker Table */}
      <div className="card overflow-hidden">

        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          <h2 className="text-lg font-semibold text-gray-800">
            All Workers
          </h2>

          <div className="flex flex-wrap items-center gap-3">

            <div className="relative w-full sm:w-72">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                placeholder="Search workers..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-gray-200 py-2 pl-10 pr-3 text-sm outline-none focus:border-emerald-500"
              />
            </div>

            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left">

            <thead>
              <tr>
                <th>Worker</th>
                <th>Contact</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {loading && (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-gray-400">
                    Loading workers...
                  </td>
                </tr>
              )}

              {!loading && filteredWorkers.map((worker) => {
                const workerId = getWorkerId(worker);

                return (
                  <tr key={workerId || worker.email}>

                    <td>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                          <UserCog size={20} />
                        </div>

                        <div>
                          <p className="font-medium text-gray-800">
                            {worker.name}
                          </p>

                          <p className="text-xs text-gray-500">
                            WRK-{workerId ? workerId.slice(-6).toUpperCase() : "N/A"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td>
                      <p className="text-sm">
                        {worker.phone || "N/A"}
                      </p>

                      <p className="text-xs text-gray-500">
                        {worker.email}
                      </p>
                    </td>

                    <td className="capitalize">{worker.role}</td>

                    <td>{formatDate(worker.createdAt)}</td>

                    <td>
                      <span
                        className={`badge ${
                          worker.status === "active"
                            ? "badge-success"
                            : "badge-danger"
                        }`}
                      >
                        {worker.status}
                      </span>
                    </td>

                    <td>
                      <div className="flex items-center gap-2">

                        <button
                          onClick={() => setSelectedWorker(worker)}
                          title="View Worker"
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Eye size={18} />
                        </button>

                        <button
                          onClick={() => toggleStatus(worker)}
                          disabled={!workerId || updatingId === workerId}
                          title={
                            worker.status === "active"
                              ? "Deactivate Worker"
                              : "Activate Worker"
                          }
                          className={`rounded-lg p-2 disabled:opacity-50 ${
                            worker.status === "active"
                              ? "text-red-600 hover:bg-red-50"
                              : "text-emerald-600 hover:bg-emerald-50"
                          }`}
                        >
                          {updatingId === workerId ? (
                            <RefreshCw size={18} className="animate-spin" />
                          ) : (
                            <Power size={18} />
                          )}
                        </button>

                      </div>
                    </td>

                  </tr>
                );
              })}

              {!loading && filteredWorkers.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-gray-500">
                    No workers found.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>
      </div>

      {/* Add Worker Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-xl">

            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  Add New Worker
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Create a worker account.
                </p>
              </div>

              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Full Name
                </label>

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Enter full name"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Phone Number
                </label>

                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="worker@example.com"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Password
                </label>

                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  required
                  minLength={8}
                  placeholder="Minimum 8 characters"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Confirm Password
                </label>

                <input
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                  minLength={8}
                  placeholder="Confirm password"
                  className="w-full rounded-lg border border-gray-200 px-3 py-2.5 outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3">

                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  disabled={submitting}
                  className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {submitting && (
                    <RefreshCw size={16} className="animate-spin" />
                  )}

                  {submitting ? "Creating..." : "Create Worker"}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* Worker Details Modal */}
      {selectedWorker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">

            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-800">
                Worker Details
              </h2>

              <button
                onClick={() => setSelectedWorker(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">

              <div>
                <p className="text-sm text-gray-500">Name</p>
                <p className="font-medium">{selectedWorker.name}</p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Email</p>
                <p className="font-medium">{selectedWorker.email}</p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Phone</p>
                <p className="font-medium">
                  {selectedWorker.phone || "N/A"}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Role</p>
                <p className="font-medium">{selectedWorker.role}</p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Status</p>
                <p className="font-medium capitalize">
                  {selectedWorker.status}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Joined</p>
                <p className="font-medium">
                  {formatDate(selectedWorker.createdAt)}
                </p>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}