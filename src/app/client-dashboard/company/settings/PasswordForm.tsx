
"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import {
  LockKeyhole,
  Eye,
  EyeOff,
  Save,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  updateCompanyPassword,
  type PasswordState,
} from "./actions";

const initialState: PasswordState = {};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Save size={17} />
      {pending ? "Updating Password..." : "Update Password"}
    </button>
  );
}

type PasswordFieldProps = {
  id: string;
  name: string;
  label: string;
  error?: string;
  autoComplete: string;
};

function PasswordField({
  id,
  name,
  label,
  error,
  autoComplete,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
        {label}
      </label>

      <div className="relative">
        <LockKeyhole
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          required
          autoComplete={autoComplete}
          className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-12 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          placeholder={`Enter ${label.toLowerCase()}`}
        />

        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {error && (
        <p className="mt-1 text-xs text-red-600">{error}</p>
      )}
    </div>
  );
}

export default function PasswordForm() {
  const [state, formAction] = useActionState(
    updateCompanyPassword,
    initialState
  );

  return (
    <form action={formAction} className="space-y-6">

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

      <PasswordField
        id="currentPassword"
        name="currentPassword"
        label="Current Password"
        autoComplete="current-password"
        error={state.errors?.currentPassword}
      />

      <PasswordField
        id="newPassword"
        name="newPassword"
        label="New Password"
        autoComplete="new-password"
        error={state.errors?.newPassword}
      />

      <PasswordField
        id="confirmPassword"
        name="confirmPassword"
        label="Confirm New Password"
        autoComplete="new-password"
        error={state.errors?.confirmPassword}
      />

      <div className="rounded-xl bg-blue-50 p-4">
        <p className="text-sm font-semibold text-blue-800">
          Password requirements
        </p>

        <ul className="mt-2 space-y-1 text-xs leading-5 text-blue-700">
          <li>• Minimum 8 characters</li>
          <li>• At least one uppercase letter</li>
          <li>• At least one lowercase letter</li>
          <li>• At least one number</li>
        </ul>
      </div>

      <div className="flex justify-end border-t border-slate-100 pt-5">
        <SubmitButton />
      </div>
    </form>
  );
}
