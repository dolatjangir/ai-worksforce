
import Link from "next/link";
import { createJob, updateJob } from "./actions";

type JobFormData = {
  id?: string;
  title?: string;
  slug?: string;
  department?: string;
  location?: string;
  type?: string;
  workMode?: string | null;
  experience?: string | null;
  salary?: string | null;
  description?: string;
  responsibilities?: string | null;
  requirements?: string | null;
  status?: string;
};

export default function JobForm({ job }: { job?: JobFormData }) {
  const isEdit = Boolean(job?.id);

  const action = isEdit
    ? updateJob.bind(null, job!.id!)
    : createJob;

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-gray-700 dark:bg-gray-900 dark:text-white";

  const labelClass =
    "mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300";

  return (
    <form action={action} className="space-y-6">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label className={labelClass}>Job Title *</label>
          <input
            name="title"
            required
            defaultValue={job?.title}
            placeholder="e.g. AI/ML Engineer"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Job Slug</label>
          <input
            name="slug"
            defaultValue={job?.slug}
            placeholder="ai-ml-engineer"
            className={inputClass}
          />
          <p className="mt-1 text-xs text-gray-500">
            Leave blank to generate automatically from the job title.
          </p>
        </div>

        <div>
          <label className={labelClass}>Department *</label>
          <input
            name="department"
            required
            defaultValue={job?.department}
            placeholder="Engineering"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Location *</label>
          <input
            name="location"
            required
            defaultValue={job?.location}
            placeholder="Jaipur, India"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Job Type *</label>
          <select
            name="type"
            required
            defaultValue={job?.type || "Full-time"}
            className={inputClass}
          >
            <option value="Full-time">Full-time</option>
            <option value="Part-time">Part-time</option>
            <option value="Internship">Internship</option>
            <option value="Contract">Contract</option>
            <option value="Freelance">Freelance</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Work Mode</label>
          <select
            name="workMode"
            defaultValue={job?.workMode || ""}
            className={inputClass}
          >
            <option value="">Select work mode</option>
            <option value="On-site">On-site</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
          </select>
        </div>

        <div>
          <label className={labelClass}>Experience</label>
          <input
            name="experience"
            defaultValue={job?.experience || ""}
            placeholder="e.g. 0–2 years"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Salary / Stipend</label>
          <input
            name="salary"
            defaultValue={job?.salary || ""}
            placeholder="e.g. ₹15,000–₹25,000/month"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Job Status *</label>
          <select
            name="status"
            defaultValue={job?.status || "DRAFT"}
            className={inputClass}
          >
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="CLOSED">Closed</option>
          </select>
        </div>
      </div>

      <div>
        <label className={labelClass}>Job Description *</label>
        <textarea
          name="description"
          required
          rows={6}
          defaultValue={job?.description}
          placeholder="Describe this job role..."
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Responsibilities</label>
        <textarea
          name="responsibilities"
          rows={5}
          defaultValue={job?.responsibilities || ""}
          placeholder={"Enter responsibilities, one per line..."}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>Requirements</label>
        <textarea
          name="requirements"
          rows={5}
          defaultValue={job?.requirements || ""}
          placeholder={"Enter job requirements, one per line..."}
          className={inputClass}
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-gray-200 pt-5 dark:border-gray-700">
        <Link
          href="/admin-dashboard/jobs"
          className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          Cancel
        </Link>

        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          {isEdit ? "Update Job" : "Create Job"}
        </button>
      </div>
    </form>
  );
}
