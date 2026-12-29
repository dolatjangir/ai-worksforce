"use client";

import { useMemo, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  setCompanyStatus,
  setJobseekerStatus,
} from "./actions";
import CompanyForm from "./components/CompanyForm";
import JobseekerForm from "./components/JobseekerForm";

type Company = {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  projectTitle: string;
  projectDescription: string;
  expertSkillsRequired: string;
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
  description: string | null;
  adminComment: string | null;
  resumeViewLink: string | null;
  profileImage: string | null;
  isActive: boolean;
  createdAt: string;
};

type Props = {
  companies: Company[];
  jobseekers: Jobseeker[];
};

type Tab = "companies" | "jobseekers";

const PAGE_SIZE = 10;

type ModalState =
  | { type: "create-company" }
  | { type: "edit-company"; data: Company }
  | { type: "create-jobseeker" }
  | { type: "edit-jobseeker"; data: Jobseeker }
  | null;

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

function StatusAction({
  id,
  active,
  type,
}: {
  id: string;
  active: boolean;
  type: "company" | "jobseeker";
}) {
  const action =
    type === "company" ? setCompanyStatus : setJobseekerStatus;

  const nextStatus = !active;

  return (
    <form
      action={action}
      onSubmit={(event) => {
        const message = nextStatus
          ? "Are you sure you want to reactivate this account?"
          : "Are you sure you want to deactivate this account?";

        if (!window.confirm(message)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <input
        type="hidden"
        name="isActive"
        value={String(nextStatus)}
      />

      <button
        type="submit"
        className={`text-xs font-semibold ${
          active
            ? "text-red-600 hover:text-red-800"
            : "text-green-600 hover:text-green-800"
        }`}
      >
        {active ? "Deactivate" : "Reactivate"}
      </button>
    </form>
  );
}

export default function RegistrationsTable({
  companies,
  jobseekers,
}: Props) {
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<Tab>("companies");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [modal, setModal] = useState<ModalState>(null);
  const [page, setPage] = useState(1);

  const closeModal = useCallback(() => {
    setModal(null);
  }, []);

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
        ].some((value) => value.toLowerCase().includes(query));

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
          jobseeker.qualification,
        ].some((value) => (value ?? "").toLowerCase().includes(query));

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && jobseeker.isActive) ||
        (statusFilter === "INACTIVE" && !jobseeker.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [jobseekers, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredJobseekers.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pagedJobseekers = filteredJobseekers.slice(pageStart, pageStart + PAGE_SIZE);

  const currentList =
    activeTab === "companies" ? filteredCompanies : filteredJobseekers;

  const totalActive =
    activeTab === "companies"
      ? companies.filter((item) => item.isActive).length
      : jobseekers.filter((item) => item.isActive).length;

  const totalInactive =
    (activeTab === "companies" ? companies.length : jobseekers.length) -
    totalActive;

  return (
    <div className="space-y-6">

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Companies</p>
          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            {companies.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Jobseekers</p>
          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            {jobseekers.length}
          </h2>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total Registrations</p>
          <h2 className="mt-2 text-3xl font-bold text-gray-900">
            {companies.length + jobseekers.length}
          </h2>
        </div>
      </div>

      {/* Registration Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">

        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-gray-100 px-5 pt-5">
          <button
            type="button"
            onClick={() => {
              setActiveTab("companies");
              setSearch("");
              setStatusFilter("ALL");
              setPage(1);
            }}
            className={`border-b-2 px-4 py-3 text-sm font-semibold ${
              activeTab === "companies"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500"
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
              setPage(1);
            }}
            className={`border-b-2 px-4 py-3 text-sm font-semibold ${
              activeTab === "jobseekers"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-gray-500"
            }`}
          >
            Jobseekers ({jobseekers.length})
          </button>
        </div>

        {/* Search and Actions */}
        <div className="flex flex-col gap-4 p-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="font-bold text-gray-900">
              {activeTab === "companies"
                ? "Company Management"
                : "Jobseeker Management"}
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              {totalActive} active · {totalInactive} inactive
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder={
                activeTab === "companies"
                  ? "Search company, email, phone..."
                  : "Search name, email, phone..."
              }
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500 sm:w-72"
            />

            <select
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="ALL">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>

            <button
              type="button"
              onClick={() =>
                setModal(
                  activeTab === "companies"
                    ? { type: "create-company" }
                    : { type: "create-jobseeker" }
                )
              }
              className="whitespace-nowrap rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              + Add {activeTab === "companies" ? "Company" : "Jobseeker"}
            </button>
          </div>
        </div>

        {/* Company Table */}
        {activeTab === "companies" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">S.No.</th>
                  <th className="px-5 py-4">Company</th>
                  <th className="px-5 py-4">Contact Person</th>
                  <th className="px-5 py-4">Email</th>
                  <th className="px-5 py-4">Phone</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Registered</th>
                  <th className="px-5 py-4">Actions</th>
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
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setModal({ type: "edit-company", data: company })
                          }
                          className="font-semibold text-blue-600 hover:text-blue-800"
                        >
                          Edit
                        </button>

                        <StatusAction
                          id={company.id}
                          active={company.isActive}
                          type="company"
                        />
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredCompanies.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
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

        {/* Jobseeker Table */}
        {activeTab === "jobseekers" && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">S.No.</th>
                  <th className="px-5 py-4">Full Name</th>
                  <th className="px-5 py-4">Email</th>
                  <th className="px-5 py-4">Phone</th>
                  <th className="px-5 py-4">Qualification</th>
                  <th className="px-5 py-4">Admin Comment</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Registered</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 text-sm">
                {pagedJobseekers.map((jobseeker, index) => (
                  <tr key={jobseeker.id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 text-gray-500">
                      {pageStart + index + 1}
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
                    <td
                      className="px-5 py-4 text-gray-600"
                      title={jobseeker.adminComment || ""}
                    >
                      <p className="line-clamp-2 w-56 whitespace-pre-line break-words">
                        {jobseeker.adminComment || "—"}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge active={jobseeker.isActive} />
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {formatDate(jobseeker.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setModal({
                              type: "edit-jobseeker",
                              data: jobseeker,
                            })
                          }
                          className="font-semibold text-blue-600 hover:text-blue-800"
                        >
                          Edit
                        </button>

                        <StatusAction
                          id={jobseeker.id}
                          active={jobseeker.isActive}
                          type="jobseeker"
                        />
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredJobseekers.length === 0 && (
                  <tr>
                    <td
                      colSpan={9}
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

        {/* Table Footer */}
        {activeTab === "jobseekers" ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 text-xs text-gray-500">
            <span>
              Page {currentPage} of {totalPages} ({filteredJobseekers.length} jobseekers)
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
                className="rounded-lg border border-gray-200 px-4 py-2 font-semibold text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
                className="rounded-lg border border-gray-200 px-4 py-2 font-semibold text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        ) : (
          <div className="border-t border-gray-100 px-5 py-4 text-xs text-gray-500">
            Showing {currentList.length} registrations
          </div>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {modal.type.startsWith("create")
                    ? "Create Registration"
                    : "Edit Registration"}
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Manage registration information.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Close form"
                className="rounded-lg px-3 py-2 text-xl text-gray-500 hover:bg-gray-100"
              >
                ×
              </button>
            </div>

            <div className="p-6">
              {modal.type === "create-company" && (
                <CompanyForm onClose={closeModal} />
              )}

              {modal.type === "edit-company" && (
                <CompanyForm
                  company={modal.data}
                  onClose={closeModal}
                />
              )}

              {modal.type === "create-jobseeker" && (
                <JobseekerForm onClose={closeModal} />
              )}

              {modal.type === "edit-jobseeker" && (
                <JobseekerForm
                  jobseeker={modal.data}
                  onClose={closeModal}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}