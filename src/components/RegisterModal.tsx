
"use client";

import { useState } from "react";

type RegisterModalProps = {
  open: boolean;
  onClose: () => void;
};

export default function RegisterModal({
  open,
  onClose,
}: RegisterModalProps) {
  const [activeTab, setActiveTab] = useState<"company" | "jobseeker">(
    "company"
  );

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Connect your registration API here.
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">

        <button
          onClick={onClose}
          className="absolute right-5 top-5 text-2xl text-gray-500"
        >
          &times;
        </button>

        <h2 className="text-2xl font-bold text-gray-900">
          Create Your Account
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Join AI WorksForce today.
        </p>

        {/* Registration Tabs */}
        <div className="mt-6 grid grid-cols-2 gap-3">

          <button
            onClick={() => setActiveTab("company")}
            className={`rounded-xl border p-4 font-semibold ${
              activeTab === "company"
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-gray-200 text-gray-600"
            }`}
          >
            Company
          </button>

          <button
            onClick={() => setActiveTab("jobseeker")}
            className={`rounded-xl border p-4 font-semibold ${
              activeTab === "jobseeker"
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-gray-200 text-gray-600"
            }`}
          >
            Job Seeker
          </button>

        </div>

        {/* Company Form */}
        {activeTab === "company" && (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">

            <h3 className="text-lg font-bold text-gray-900">
              Company Registration
            </h3>

            <input required name="companyName" placeholder="Company Name"
              className="w-full rounded-lg border p-3" />

            <input required name="contactPerson" placeholder="Contact Person"
              className="w-full rounded-lg border p-3" />

            <input required type="email" name="email" placeholder="Business Email"
              className="w-full rounded-lg border p-3" />

            <input required type="tel" name="phone" placeholder="Phone Number"
              className="w-full rounded-lg border p-3" />

            <input required type="password" name="password" placeholder="Password"
              className="w-full rounded-lg border p-3" />

            <button type="submit"
              className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700">
              Register as Company
            </button>

          </form>
        )}

        {/* Job Seeker Form */}
        {activeTab === "jobseeker" && (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">

            <h3 className="text-lg font-bold text-gray-900">
              Job Seeker Registration
            </h3>

            <input required name="fullName" placeholder="Full Name"
              className="w-full rounded-lg border p-3" />

            <input required type="email" name="email" placeholder="Email Address"
              className="w-full rounded-lg border p-3" />

            <input required type="tel" name="phone" placeholder="Phone Number"
              className="w-full rounded-lg border p-3" />

            <input required name="qualification" placeholder="Qualification"
              className="w-full rounded-lg border p-3" />

            <input required name="skills" placeholder="Skills"
              className="w-full rounded-lg border p-3" />

            <input required type="password" name="password" placeholder="Password"
              className="w-full rounded-lg border p-3" />

            <button type="submit"
              className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700">
              Register as Job Seeker
            </button>

          </form>
        )}

      </div>
    </div>
  );
}
