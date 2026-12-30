"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import apiRequest from "@/lib/api";

export default function AddCustomerPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    nid: "",
    address: "",
    occupation: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Submit Customer to Backend
  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        nid: formData.nid.trim(),
        address: formData.address.trim(),
        occupation: formData.occupation.trim(),
      };

      const data = await apiRequest("/customers", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setSuccess(data.message || "Customer created successfully!");

      // Redirect to Customer List
      setTimeout(() => {
        router.push("/admin/customers");
      }, 1000);

    } catch (err) {
      setError(err.message || "Failed to create customer.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none";

  return (
    <div>
      {/* Header */}
      <div className="mb-7">
        <Link
          href="/admin/customers"
          className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-emerald-600"
        >
          <ArrowLeft size={17} />
          Back to Customers
        </Link>

        <h1 className="text-2xl font-bold text-slate-800">
          Add New Customer
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Enter customer information below.
        </p>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="max-w-4xl rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        <h2 className="mb-6 border-b pb-4 text-lg font-semibold text-slate-800">
          Customer Information
        </h2>

        {/* Error Message */}
        {error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-600">
            {success}
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

          {/* Name */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Full Name *
            </label>

            <input
              type="text"
              name="name"
              placeholder="Enter full name"
              value={formData.name}
              onChange={handleChange}
              className={inputClass}
              required
              minLength={2}
              maxLength={100}
            />
          </div>

          {/* Phone */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Phone Number *
            </label>

            <input
              type="tel"
              name="phone"
              placeholder="01XXXXXXXXX"
              value={formData.phone}
              onChange={handleChange}
              className={inputClass}
              required
              maxLength={20}
            />
          </div>

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Email Address
            </label>

            <input
              type="email"
              name="email"
              placeholder="example@gmail.com"
              value={formData.email}
              onChange={handleChange}
              className={inputClass}
              maxLength={100}
            />
          </div>

          {/* NID */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              NID Number
            </label>

            <input
              type="text"
              name="nid"
              placeholder="Enter NID number"
              value={formData.nid}
              onChange={handleChange}
              className={inputClass}
              maxLength={30}
            />
          </div>

          {/* Occupation */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Occupation
            </label>

            <input
              type="text"
              name="occupation"
              placeholder="Enter occupation"
              value={formData.occupation}
              onChange={handleChange}
              className={inputClass}
              maxLength={100}
            />
          </div>

          {/* Address */}
          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Address *
            </label>

            <textarea
              name="address"
              rows="3"
              placeholder="Enter full address"
              value={formData.address}
              onChange={handleChange}
              className={inputClass}
              required
              maxLength={300}
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="mt-7 flex justify-end gap-3 border-t pt-5">
          <Link
            href="/admin/customers"
            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Save size={17} />

            {loading ? "Saving..." : "Save Customer"}
          </button>
        </div>
      </form>
    </div>
  );
}