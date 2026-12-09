
"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  Building2,
  UserRound,
  Phone,
  Mail,
  Save,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  updateCompanyProfile,
  type ProfileState,
} from "./actions";

const initialState: ProfileState = {};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Save size={17} />
      {pending ? "Saving Changes..." : "Save Changes"}
    </button>
  );
}

type ProfileFormProps = {
  company: {
    companyName: string;
    contactPerson: string;
    email: string;
    phone: string;
  };
};

export default function ProfileForm({ company }: ProfileFormProps) {
  const [state, formAction] = useActionState(
    updateCompanyProfile,
    initialState
  );

  return (
    <form action={formAction} className="space-y-6">

      {/* Response Message */}
      {state.message && (
        <div
          className={`flex items-start gap-3 rounded-xl border p-4 ${
            state.success
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {state.success ? (
            <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
          ) : (
            <AlertCircle size={20} className="mt-0.5 shrink-0" />
          )}

          <p className="text-sm font-medium">{state.message}</p>
        </div>
      )}

      {/* Company Name */}
      <div>
        <label
          htmlFor="companyName"
          className="mb-2 block text-sm font-semibold text-slate-700"
        >
          Company Name *
        </label>

        <div className="relative">
          <Building2
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            id="companyName"
            name="companyName"
            type="text"
            required
            maxLength={150}
            defaultValue={company.companyName}
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            placeholder="Enter company name"
          />
        </div>

        {state.errors?.companyName && (
          <p className="mt-1 text-xs text-red-600">
            {state.errors.companyName}
          </p>
        )}
      </div>

      {/* Contact Person */}
      <div>
        <label
          htmlFor="contactPerson"
          className="mb-2 block text-sm font-semibold text-slate-700"
        >
          Contact Person *
        </label>

        <div className="relative">
          <UserRound
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            id="contactPerson"
            name="contactPerson"
            type="text"
            required
            maxLength={120}
            defaultValue={company.contactPerson}
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            placeholder="Enter contact person name"
          />
        </div>

        {state.errors?.contactPerson && (
          <p className="mt-1 text-xs text-red-600">
            {state.errors.contactPerson}
          </p>
        )}
      </div>

      {/* Email */}
      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-semibold text-slate-700"
        >
          Email Address
        </label>

        <div className="relative">
          <Mail
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            id="email"
            type="email"
            value={company.email}
            readOnly
            className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 py-3 pl-12 pr-4 text-sm text-slate-500 outline-none"
          />
        </div>

        <p className="mt-2 text-xs text-slate-400">
          Email changes are currently managed separately for account security.
        </p>
      </div>

      {/* Phone */}
      <div>
        <label
          htmlFor="phone"
          className="mb-2 block text-sm font-semibold text-slate-700"
        >
          Phone Number *
        </label>

        <div className="relative">
          <Phone
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            id="phone"
            name="phone"
            type="tel"
            required
            maxLength={30}
            defaultValue={company.phone}
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            placeholder="Enter phone number"
          />
        </div>

        {state.errors?.phone && (
          <p className="mt-1 text-xs text-red-600">
            {state.errors.phone}
          </p>
        )}
      </div>

      {/* Submit */}
      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-5">
        <button
          type="reset"
          className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          Reset
        </button>

        <SubmitButton />
      </div>
    </form>
  );
}
