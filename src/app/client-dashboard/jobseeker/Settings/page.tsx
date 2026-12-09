
import { auth } from "@/auth";
import { prisma } from "../../../../../lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import PasswordForm from "./PasswordForm";

export default async function JobseekerSettingsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  if (session.user.role !== "JOBSEEKER") {
    redirect("/auth/redirect");
  }

  const jobseeker = await prisma.jobseeker.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      fullName: true,
      email: true,
      phone: true,
      isActive: true,
      createdAt: true,
    },
  });

  if (!jobseeker) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-5xl space-y-6">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Link
            href="/client-dashboard/jobseeker"
            className="hover:text-blue-600"
          >
            Dashboard
          </Link>
          <span>/</span>
          <span className="font-semibold text-gray-900">
            Settings
          </span>
        </div>

        {/* Page Heading */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
            Settings
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage your account information and security preferences.
          </p>
        </div>

        {/* Account Information */}
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-5">
            <h2 className="text-lg font-bold text-gray-900">
              Account Information
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Your registered account details.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-gray-400">
                Full Name
              </p>
              <p className="mt-1 text-sm font-semibold text-gray-800">
                {jobseeker.fullName}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-400">
                Email Address
              </p>
              <p className="mt-1 break-all text-sm font-semibold text-gray-800">
                {jobseeker.email}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-400">
                Phone Number
              </p>
              <p className="mt-1 text-sm font-semibold text-gray-800">
                {jobseeker.phone || "Not provided"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-400">
                Account Type
              </p>
              <p className="mt-1 text-sm font-semibold text-gray-800">
                Jobseeker
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-400">
                Registration Date
              </p>
              <p className="mt-1 text-sm font-semibold text-gray-800">
                {new Date(jobseeker.createdAt).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-gray-400">
                Account Status
              </p>

              <span
                className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                  jobseeker.isActive
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {jobseeker.isActive ? "Active" : "Inactive"}
              </span>
            </div>
          </div>

          <div className="border-t border-gray-100 px-6 py-4">
            <Link
              href="/client-dashboard/jobseeker/profile"
              className="text-sm font-semibold text-blue-600 hover:text-blue-800"
            >
              Edit Profile →
            </Link>
          </div>
        </section>

        {/* Password and Security */}
        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-5">
            <h2 className="text-lg font-bold text-gray-900">
              Password & Security
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Change your password to keep your account secure.
            </p>
          </div>

          <div className="p-6">
            <PasswordForm />
          </div>
        </section>

        {/* Security Information */}
        <section className="rounded-2xl border border-blue-100 bg-blue-50 p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600">
              <span className="text-lg">🔒</span>
            </div>

            <div>
              <h3 className="font-bold text-gray-900">
                Keep Your Account Secure
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-gray-600">
                <li>• Never share your password with anyone.</li>
                <li>• Use a strong and unique password.</li>
                <li>• Always log out when using a shared computer.</li>
                <li>• Keep your registered email address accessible.</li>
              </ul>
            </div>
          </div>
        </section>

        {/* Navigation */}
        <div className="flex flex-wrap justify-between gap-3">
          <Link
            href="/client-dashboard/jobseeker/resume"
            className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            ← My Resume
          </Link>

          <Link
            href="/client-dashboard/jobseeker"
            className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Back to Dashboard
          </Link>
        </div>

      </div>
    </div>
  );
}