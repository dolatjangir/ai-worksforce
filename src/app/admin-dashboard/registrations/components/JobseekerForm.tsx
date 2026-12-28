"use client";

import { useActionState, useEffect, useState } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import {
  createJobseeker,
  updateJobseeker,
  type RegistrationState,
} from "../actions";

type JobseekerData = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  qualification: string | null;
  knowledgeLevel: string | null;
  description: string | null;
  adminComment: string | null;
  resumeViewLink: string | null;
};

type Props = {
  jobseeker?: JobseekerData | null;
  onClose: () => void;
};

const initialState: RegistrationState = {
  success: false,
  message: "",
};

function SaveButton({ editing }: { editing: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
    >
      {pending
        ? "Saving..."
        : editing
          ? "Update Jobseeker"
          : "Create Jobseeker"}
    </button>
  );
}

export default function JobseekerForm({
  jobseeker,
  onClose,
}: Props) {
  const editing = Boolean(jobseeker);
  const router = useRouter();
  const [showResume, setShowResume] = useState(false);
  const resumeUrl = jobseeker
    ? `/api/admin/candidates/${encodeURIComponent(jobseeker.id)}/resume`
    : "";

  const action = editing ? updateJobseeker : createJobseeker;

  const [state, formAction] = useActionState(action, initialState);

  useEffect(() => {
    if (state.success) {
      router.refresh();
      onClose();
    }
  }, [state.success, router, onClose]);

  return (
    <form action={formAction} className="space-y-5">
      {editing && (
        <input type="hidden" name="id" value={jobseeker!.id} />
      )}

      {state.message && (
        <div
          className={`rounded-xl border p-3 text-sm ${
            state.success
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {state.message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Full Name *
          </label>
          <input
            name="fullName"
            required
            maxLength={100}
            defaultValue={jobseeker?.fullName || ""}
            placeholder="Enter full name"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Email Address *
          </label>
          <input
            name="email"
            type="email"
            required
            disabled={editing}
            defaultValue={jobseeker?.email || ""}
            placeholder="user@example.com"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
          />
          {editing && (
            <p className="mt-1 text-xs text-gray-400">
              Login email cannot be changed here.
            </p>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Phone Number *
          </label>
          <input
            name="phone"
            type="tel"
            required
            maxLength={20}
            defaultValue={jobseeker?.phone || ""}
            placeholder="Enter phone number"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Qualification
          </label>
          <input
            name="qualification"
            maxLength={150}
            defaultValue={jobseeker?.qualification || ""}
            placeholder="e.g. B.Tech, BCA, MBA"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Knowledge Level
          </label>
          <select
            name="knowledgeLevel"
            defaultValue={jobseeker?.knowledgeLevel || ""}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
          >
            <option value="">Select knowledge level</option>
            <option value="Basic">Basic</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
            <option value="Expert">Expert</option>
          </select>
        </div>

        {!editing && (
          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Initial Password *
            </label>
            <input
              name="password"
              type="password"
              required
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              placeholder="Create a temporary password"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
            <p className="mt-1 text-xs text-gray-400">
              At least 8 characters, including uppercase, lowercase and a number.
            </p>
          </div>
        )}

        <div className="sm:col-span-2">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            About Jobseeker
          </label>
          <textarea
            name="description"
            rows={4}
            maxLength={2000}
            defaultValue={jobseeker?.description || ""}
            placeholder="Enter profile description..."
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        {editing && (
          <div className="sm:col-span-2">
            <label
              htmlFor="adminComment"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Admin Comment
            </label>
            <textarea
              id="adminComment"
              name="adminComment"
              rows={3}
              maxLength={2000}
              defaultValue={jobseeker?.adminComment || ""}
              placeholder="Write a private note about this jobseeker..."
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
            <p className="mt-1 text-xs text-gray-400">
              Only for admins. Not shown on the public website.
            </p>
          </div>
        )}
      </div>

      {jobseeker?.resumeViewLink && (
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setShowResume((current) => !current)}
              aria-expanded={showResume}
              className="flex-1 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              {showResume ? "Hide Resume" : "Show Resume"}
            </button>
            <a
              href={`${resumeUrl}?download=true`}
              className="flex-1 rounded-xl border border-gray-200 bg-white px-5 py-3 text-center text-sm font-semibold text-gray-600 hover:bg-gray-100"
            >
              Download
            </a>
          </div>

          {showResume && (
            <iframe
              src={resumeUrl}
              title={`Resume of ${jobseeker.fullName}`}
              className="mt-4 h-[70vh] w-full rounded-lg border border-gray-200 bg-white"
            />
          )}
        </div>
      )}

      <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
        >
          Cancel
        </button>
        <SaveButton editing={editing} />
      </div>
    </form>
  );
}