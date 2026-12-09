
"use client";

import { useState } from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  updateJobseekerPassword,
  type PasswordState,
} from "./actions";

const initialState: PasswordState = {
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
      {pending ? "Updating Password..." : "Update Password"}
    </button>
  );
}

type PasswordFieldProps = {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
};

function PasswordField({
  label,
  name,
  value,
  onChange,
  placeholder,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label
        htmlFor={name}
        className="mb-2 block text-sm font-semibold text-gray-700"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={name}
          name={name}
          type={visible ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required
          autoComplete={
            name === "currentPassword"
              ? "current-password"
              : "new-password"
          }
          placeholder={placeholder}
          className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 pr-20 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <button
          type="button"
          onClick={() => setVisible(!visible)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-blue-600 hover:text-blue-800"
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}

export default function PasswordForm() {
  const [state, formAction] = useActionState(
    updateJobseekerPassword,
    initialState
  );

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const requirements = [
    {
      label: "At least 8 characters",
      valid: newPassword.length >= 8 && newPassword.length <= 72,
    },
    {
      label: "One uppercase letter",
      valid: /[A-Z]/.test(newPassword),
    },
    {
      label: "One lowercase letter",
      valid: /[a-z]/.test(newPassword),
    },
    {
      label: "One number",
      valid: /[0-9]/.test(newPassword),
    },
  ];

  return (
    <form
      action={formAction}
      onSubmit={() => {
        // Clear the previous response when submitting a new request.
      }}
      className="space-y-5"
    >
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

      <PasswordField
        label="Current Password"
        name="currentPassword"
        value={currentPassword}
        onChange={setCurrentPassword}
        placeholder="Enter your current password"
      />

      <PasswordField
        label="New Password"
        name="newPassword"
        value={newPassword}
        onChange={setNewPassword}
        placeholder="Enter your new password"
      />

      <PasswordField
        label="Confirm New Password"
        name="confirmPassword"
        value={confirmPassword}
        onChange={setConfirmPassword}
        placeholder="Confirm your new password"
      />

      <div className="rounded-xl bg-gray-50 p-4">
        <p className="mb-3 text-sm font-semibold text-gray-700">
          Password Requirements
        </p>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {requirements.map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-2 text-xs"
            >
              <span
                className={
                  item.valid ? "text-green-600" : "text-gray-400"
                }
              >
                {item.valid ? "✓" : "○"}
              </span>
              <span
                className={
                  item.valid ? "text-green-700" : "text-gray-500"
                }
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end border-t border-gray-100 pt-5">
        <SubmitButton />
      </div>
    </form>
  );
}