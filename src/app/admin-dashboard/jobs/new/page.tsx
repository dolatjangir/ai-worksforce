
import Link from "next/link";
import { ArrowLeft, BriefcaseBusiness } from "lucide-react";
import JobForm from "../JobForm";

export default function NewJobPage() {
  return (
    <div className="min-h-screen bg-[#f5f7fc] p-4 md:p-8">

      <div className="mx-auto max-w-5xl space-y-6">

        {/* Page Heading */}
        <div>
          <Link
            href="/admin-dashboard/jobs"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to Jobs
          </Link>

          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <BriefcaseBusiness size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Add New Job
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Add a new career opportunity to AI WorksForce.
              </p>
            </div>
          </div>
        </div>

        {/* Form Container */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-8">

          <JobForm />

        </div>

      </div>
    </div>
  );
}
