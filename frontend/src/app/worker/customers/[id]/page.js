"use client";

import { Suspense, useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import {
  ArrowLeft,
  User,
  Phone,
  MapPin,
  Mail,
  CreditCard,
  Briefcase,
  CalendarDays,
  Pencil,
  Save,
  X,
  RefreshCw,
} from "lucide-react";

import apiRequest from "@/lib/api";

// ======================================
// MAIN PAGE
// ======================================

export default function CustomerProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="card py-16 text-center text-gray-500">
          Loading customer page...
        </div>
      }
    >
      <CustomerProfileContent />
    </Suspense>
  );
}

// ======================================
// CUSTOMER PROFILE
// ======================================

function CustomerProfileContent() {
  const params = useParams();
  const customerId = params.id;

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [editing, setEditing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    nid: "",
    address: "",
    occupation: "",
  });

  // ======================================
  // POPULATE FORM
  // ======================================

  const populateForm = (customerData) => {
    setFormData({
      name: customerData.name || "",
      phone: customerData.phone || "",
      email: customerData.email || "",
      nid: customerData.nid || "",
      address: customerData.address || "",
      occupation: customerData.occupation || "",
    });
  };

  // ======================================
  // FETCH CUSTOMER
  // ======================================

  const fetchCustomer = useCallback(async () => {
    try {
      const data = await apiRequest(`/customers/${customerId}`);

      if (!data.customer) {
        throw new Error("Customer data not found.");
      }

      setCustomer(data.customer);
      populateForm(data.customer);
      setError("");
    } catch (err) {
      setCustomer(null);
      setError(err.message || "Failed to fetch customer.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [customerId]);

  // ======================================
  // INITIAL DATA FETCH
  // ======================================

  useEffect(() => {
    let active = true;

    const loadCustomer = async () => {
      try {
        const data = await apiRequest(`/customers/${customerId}`);

        if (!active) return;

        if (!data.customer) {
          throw new Error("Customer data not found.");
        }

        setCustomer(data.customer);
        populateForm(data.customer);
        setError("");
      } catch (err) {
        if (active) {
          setCustomer(null);
          setError(err.message || "Failed to fetch customer.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    if (customerId) {
      loadCustomer();
    }

    return () => {
      active = false;
    };
  }, [customerId]);

  // ======================================
  // HANDLE INPUT CHANGES
  // ======================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ======================================
  // UPDATE CUSTOMER
  // ======================================

  const handleUpdate = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setUpdating(true);

    try {
      const payload = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        nid: formData.nid.trim(),
        address: formData.address.trim(),
        occupation: formData.occupation.trim(),
      };

      const data = await apiRequest(`/customers/${customerId}`, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });

      if (!data.customer) {
        throw new Error("Updated customer data not found.");
      }

      setCustomer(data.customer);
      populateForm(data.customer);

      setEditing(false);
      setSuccess("Customer updated successfully!");
    } catch (err) {
      setError(err.message || "Failed to update customer.");
    } finally {
      setUpdating(false);
    }
  };

  // ======================================
  // REFRESH CUSTOMER
  // ======================================

  const handleRefresh = async () => {
    setRefreshing(true);
    setSuccess("");
    await fetchCustomer();
  };

  // ======================================
  // CANCEL EDITING
  // ======================================

  const handleCancel = () => {
    setEditing(false);
    setError("");
    populateForm(customer);
  };

  // ======================================
  // FORM STYLING
  // ======================================

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none";

  // ======================================
  // FORMAT DATE
  // ======================================

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // ======================================
  // LOADING
  // ======================================

  if (loading) {
    return (
      <div className="card py-16 text-center text-gray-500">
        Loading customer details...
      </div>
    );
  }

  // ======================================
  // CUSTOMER NOT FOUND
  // ======================================

  if (!customer) {
    return (
      <div className="card py-16 text-center">
        <h2 className="text-xl font-bold text-gray-800">
          Customer Not Found
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          {error || "Customer does not exist."}
        </p>

        <Link
          href="/worker/customers/new"
          className="mt-5 inline-flex items-center gap-2 text-emerald-600"
        >
          <ArrowLeft size={17} />
          Back to Customers
        </Link>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="mx-auto mt-5 flex items-center gap-2 text-sm text-gray-600"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Try Again
        </button>
      </div>
    );
  }

  // ======================================
  // MAIN UI
  // ======================================

  return (
    <div className="space-y-6">

      {/* HEADER */}

      <div>
        <Link
         href="/worker/customers"
          className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-emerald-600"
        >
          <ArrowLeft size={17} />
          Back to Customers
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Customer Profile
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              View and manage customer information.
            </p>
          </div>

          <div className="flex items-center gap-3">

            <button
              onClick={handleRefresh}
              disabled={refreshing || updating}
              className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            {!editing && (
              <button
                onClick={() => {
                  setError("");
                  setSuccess("");
                  setEditing(true);
                }}
                className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <Pencil size={16} />
                Edit Customer
              </button>
            )}

          </div>
        </div>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* SUCCESS MESSAGE */}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-600">
          {success}
        </div>
      )}

      {/* CUSTOMER INFORMATION */}

      <div className="card">

        <div className="mb-6 flex items-center gap-4 border-b pb-5">

          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <User size={28} />
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              {customer.name}
            </h2>

            <p className="text-sm text-gray-500">
              {customer.customerCode}
            </p>
          </div>

          <span
            className={`ml-auto badge ${
              customer.status === "active"
                ? "badge-success"
                : "badge-danger"
            }`}
          >
            {customer.status}
          </span>

        </div>

        {/* EDIT FORM */}

        {editing ? (

          <form onSubmit={handleUpdate}>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Full Name *
                </label>

                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  minLength={2}
                  maxLength={100}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Phone Number *
                </label>

                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className={inputClass}
                  required
                  maxLength={20}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Email Address
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={inputClass}
                  maxLength={100}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  NID Number
                </label>

                <input
                  name="nid"
                  value={formData.nid}
                  onChange={handleChange}
                  className={inputClass}
                  maxLength={30}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Occupation
                </label>

                <input
                  name="occupation"
                  value={formData.occupation}
                  onChange={handleChange}
                  className={inputClass}
                  maxLength={100}
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Address *
                </label>

                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  rows={3}
                  className={inputClass}
                  required
                  maxLength={300}
                />
              </div>

            </div>

            {/* FORM BUTTONS */}

            <div className="mt-6 flex justify-end gap-3 border-t pt-5">

              <button
                type="button"
                onClick={handleCancel}
                disabled={updating}
                className="flex items-center gap-2 rounded-lg border border-gray-300 px-5 py-2.5 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                <X size={16} />
                Cancel
              </button>

              <button
                type="submit"
                disabled={updating}
                className="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                <Save size={17} />
                {updating ? "Updating..." : "Update Customer"}
              </button>

            </div>

          </form>

        ) : (

          /* VIEW INFORMATION */

          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">

            <Info
              label="Phone Number"
              value={customer.phone}
              icon={Phone}
            />

            <Info
              label="Email Address"
              value={customer.email}
              icon={Mail}
            />

            <Info
              label="NID Number"
              value={customer.nid}
              icon={CreditCard}
            />

            <Info
              label="Address"
              value={customer.address}
              icon={MapPin}
            />

            <Info
              label="Occupation"
              value={customer.occupation}
              icon={Briefcase}
            />

            <Info
              label="Joined Date"
              value={formatDate(customer.createdAt)}
              icon={CalendarDays}
            />

          </div>

        )}

      </div>

      {/* FINANCIAL OVERVIEW */}

      <div className="card">

        <h2 className="mb-3 text-lg font-semibold text-gray-800">
          Financial Overview
        </h2>

        <p className="text-sm text-gray-500">
          Loan records, savings information and transaction history
          will be connected with their respective backend APIs in
          the upcoming integration steps.
        </p>

      </div>

    </div>
  );
}

// ======================================
// REUSABLE INFO COMPONENT
// ======================================

function Info({ label, value, icon: Icon }) {
  return (
    <div className="flex items-start gap-3">

      <div className="rounded-lg bg-gray-100 p-2 text-gray-500">
        <Icon size={18} />
      </div>

      <div>
        <p className="text-xs text-gray-500">
          {label}
        </p>

        <p className="mt-1 font-medium text-gray-800">
          {value || "N/A"}
        </p>
      </div>

    </div>
  );
}