
"use client";

import { useMemo, useState } from "react";

type Company = {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  isActive: boolean;
  createdAt: string;
};

type Jobseeker = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  qualification: string | null;
  knowledgeLevel: string | null;
  isActive: boolean;
  createdAt: string;
};

type Props = {
  companies: Company[];
  jobseekers: Jobseeker[];
};

type Tab = "companies" | "jobseekers";

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        active
          ? "bg-green-50 text-green-700"
          : "bg-red-50 text-red-700"
      }`}
    >
      {active ? "Active" : "Inactive"}
    </span>
  );
}

export default function RegistrationsTable({
  companies,
  jobseekers,
}: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("companies");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filteredCompanies = useMemo(() => {
    const query = search.toLowerCase().trim();

    return companies.filter((company) => {
      const matchesSearch =
        !query ||
        [
          company.companyName,
          company.contactPerson,
          company.email,
          company.phone,
        ].some((value) => value?.toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && company.isActive) ||
        (statusFilter === "INACTIVE" && !company.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [companies, search, statusFilter]);

  const filteredJobseekers = useMemo(() => {
    const query = search.toLowerCase().trim();

    return jobseekers.filter((jobseeker) => {
      const matchesSearch =
        !query ||
        [
          jobseeker.fullName,
          jobseeker.email,
          jobseeker.phone,
          jobseeker.qualification || "",
        ].some((value) => value?.toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && jobseeker.isActive) ||
        (statusFilter === "INACTIVE" && !jobseeker.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [jobseekers, search, statusFilter]);

  const activeCount =
    activeTab === "companies"
      ? companies.filter((item) => item.isActive).length
      : jobseekers.filter((item) => item.isActive).length;

  const inactiveCount =
    activeTab === "companies"
      ? companies.length - activeCount
      : jobseekers.length - activeCount;

  return (
    <div className="space-y-6">

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Total Companies
              </p>
              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                {companies.length}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-xl">
              🏢
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">
                Total Jobseekers
              </p>
              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                {jobseekers.length}
              </h2>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-50 text-xl">
              👥
            </div>
          </div>
        </div>
      </div>

      {/* Registration Management */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-gray-100 px-5 pt-5">
          <button
            type="button"
            onClick={() => {
              setActiveTab("companies");
              setSearch("");
              setStatusFilter("ALL");
            }}
            className={`rounded-t-lg border-b-2 px-4 py-3 text-sm font-semibold transition ${
              activeTab === "companies"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            Companies ({companies.length})
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("jobseekers");
              setSearch("");
              setStatusFilter("ALL");
            }}
            className={`rounded-t-lg border-b-2 px-4 py-3 text-sm font-semibold transition ${
              activeTab === "jobseekers"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            Jobseekers ({jobseekers.length})
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-bold text-gray-900">
              {activeTab === "companies"
                ? "Company Registrations"
                : "Jobseeker Registrations"}
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {activeCount} active · {inactiveCount} inactive
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                activeTab === "companies"
                  ? "Search company, email, phone..."
                  : "Search name, email, phone..."
              }
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 sm:w-72"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>

        {/* Companies Table */}
        {activeTab === "companies" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">S.No.</th>
                  <th className="px-5 py-4">Company</th>
                  <th className="px-5 py-4">Contact Person</th>
                  <th className="px-5 py-4">Email</th>
                  <th className="px-5 py-4">Phone</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Registered On</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredCompanies.map((company, index) => (
                  <tr key={company.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 text-gray-500">
                      {index + 1}
                    </td>
                    <td className="px-5 py-4 font-semibold text-gray-900">
                      {company.companyName}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {company.contactPerson}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {company.email}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {company.phone}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge active={company.isActive} />
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {formatDate(company.createdAt)}
                    </td>
                  </tr>
                ))}

                {filteredCompanies.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-12 text-center text-gray-500"
                    >
                      No companies found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Jobseekers Table */}
        {activeTab === "jobseekers" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">S.No.</th>
                  <th className="px-5 py-4">Full Name</th>
                  <th className="px-5 py-4">Email</th>
                  <th className="px-5 py-4">Phone</th>
                  <th className="px-5 py-4">Qualification</th>
                  <th className="px-5 py-4">Knowledge Level</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Registered On</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 text-sm">
                {filteredJobseekers.map((jobseeker, index) => (
                  <tr key={jobseeker.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 text-gray-500">
                      {index + 1}
                    </td>
                    <td className="px-5 py-4 font-semibold text-gray-900">
                      {jobseeker.fullName}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {jobseeker.email}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {jobseeker.phone}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {jobseeker.qualification || "—"}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {jobseeker.knowledgeLevel || "—"}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge active={jobseeker.isActive} />
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {formatDate(jobseeker.createdAt)}
                    </td>
                  </tr>
                ))}

                {filteredJobseekers.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-5 py-12 text-center text-gray-500"
                    >
                      No jobseekers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer */}
        <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-500">
          Showing{" "}
          {activeTab === "companies"
            ? filteredCompanies.length
            : filteredJobseekers.length}{" "}
          of{" "}
          {activeTab === "companies"
            ? companies.length
            : jobseekers.length}{" "}
          registrations
        </div>
      </div>
    </div>
  );
}
