
"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { updateJobseekerProfile, type ProfileState } from "./actions";

const initialState: ProfileState = {
  success: false,
  message: "",
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Saving Changes..." : "Save Changes"}
    </button>
  );
}

type ProfileFormProps = {
  profile: {
    fullName: string;
    email: string;
    phone: string;
    qualification: string;
    knowledgeLevel: string;
    description: string;
  };
};

export default function ProfileForm({ profile }: ProfileFormProps) {
  const [state, formAction] = useActionState(
    updateJobseekerProfile,
    initialState
  );

  return (
    <form action={formAction} className="space-y-6">
      {state.message && (
        <div
          className={`rounded-xl border p-4 text-sm ${
            state.success
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {state.message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Full Name *
          </label>
          <input
            name="fullName"
            type="text"
            required
            maxLength={100}
            defaultValue={profile.fullName}
            placeholder="Enter your full name"
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Email Address
          </label>
          <input
            type="email"
            value={profile.email}
            readOnly
            className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-100 px-4 py-3 text-sm text-gray-500 outline-none"
          />
          <p className="mt-1 text-xs text-gray-400">
            Email is used for login and cannot be changed here.
          </p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Phone Number *
          </label>
          <input
            name="phone"
            type="tel"
            required
            maxLength={20}
            defaultValue={profile.phone}
            placeholder="Enter your phone number"
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Qualification
          </label>
          <input
            name="qualification"
            type="text"
            defaultValue={profile.qualification}
            placeholder="e.g. B.Tech, BCA, MBA"
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            Knowledge Level
          </label>
          <select
            name="knowledgeLevel"
            defaultValue={profile.knowledgeLevel}
            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">Select your knowledge level</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
            <option value="Expert">Expert</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-semibold text-gray-700">
            About Yourself
          </label>
          <textarea
            name="description"
            rows={5}
            maxLength={2000}
            defaultValue={profile.description}
            placeholder="Write a short introduction about yourself, your experience, and your career goals..."
            className="w-full resize-y rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-gray-100 pt-5">
        <button
          type="reset"
          className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
        >
          Reset
        </button>

        <SubmitButton />
      </div>
    </form>
  );
}
