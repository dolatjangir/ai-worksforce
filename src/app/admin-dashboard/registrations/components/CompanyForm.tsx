
"use client";

import { useActionState, useEffect } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import {
  createCompany,
  updateCompany,
  type RegistrationState,
} from "../actions";

type CompanyData = {
  id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  projectTitle: string;
  projectDescription: string;
  expertSkillsRequired: string;
};

type Props = {
  company?: CompanyData | null;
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
          ? "Update Company"
          : "Create Company"}
    </button>
  );
}

export default function CompanyForm({ company, onClose }: Props) {
  const editing = Boolean(company);
  const router = useRouter();

  const action = editing ? updateCompany : createCompany;

  const [state, formAction] = useActionState(action, initialState);

  useEffect(() => {
    if (state.success) {
      router.refresh();
      onClose();
    }
  }, [state.success, router, onClose]);

  return (
    <form action={formAction} className="space-y-5">
      {editing && <input type="hidden" name="id" value={company!.id} />}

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
            Company Name *
          </label>
          <input
            name="companyName"
            required
            maxLength={150}
            defaultValue={company?.companyName || ""}
            placeholder="Enter company name"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Contact Person *
          </label>
          <input
            name="contactPerson"
            required
            maxLength={100}
            defaultValue={company?.contactPerson || ""}
            placeholder="Enter contact person"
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
            defaultValue={company?.email || ""}
            placeholder="company@example.com"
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
            defaultValue={company?.phone || ""}
            placeholder="Enter phone number"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
          />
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
      </div>

      <div className="border-t border-gray-100 pt-5">
        <h3 className="mb-4 font-semibold text-gray-900">
          Project Requirements
        </h3>

        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Project Title
            </label>
            <input
              name="projectTitle"
              maxLength={200}
              defaultValue={company?.projectTitle || ""}
              placeholder="Enter project title"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Project Description
            </label>
            <textarea
              name="projectDescription"
              rows={3}
              maxLength={5000}
              defaultValue={company?.projectDescription || ""}
              placeholder="Describe the project..."
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Expert Skills Required
            </label>
            <textarea
              name="expertSkillsRequired"
              rows={2}
              maxLength={2000}
              defaultValue={company?.expertSkillsRequired || ""}
              placeholder="e.g. React, Next.js, Python..."
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>
      </div>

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
