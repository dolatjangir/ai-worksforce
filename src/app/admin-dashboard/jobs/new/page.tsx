
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import JobForm from "../JobForm";

export default function NewJobPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
      <div>
        <Link
          href="/admin-dashboard/jobs"
          className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
        >
          <ArrowLeft size={16} />
          Back to Jobs
        </Link>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Add New Job
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Add a new career opportunity to AI WorksForce.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-950 md:p-8">
        <JobForm />
      </div>
    </div>
  );
}
