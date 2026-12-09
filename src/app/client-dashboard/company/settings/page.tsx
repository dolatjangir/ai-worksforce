
import { auth } from "@/auth";
import { prisma } from "../../../../../lib/prisma";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";

import {
  Building2,
  ArrowLeft,
  Settings,
  LockKeyhole,
  Mail,
  CalendarDays,
  ShieldCheck,
  UserRound,
} from "lucide-react";

import PasswordForm from "./PasswordForm";

export const dynamic = "force-dynamic";

export default async function CompanySettingsPage() {
  // 1. Authentication
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  // 2. Company role protection
  if (session.user.role !== "COMPANY") {
    redirect("/auth/redirect");
  }

  // 3. Fetch company account
  const company = await prisma.company.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      id: true,
      companyName: true,
      contactPerson: true,
      email: true,
      isActive: true,
      createdAt: true,
    },
  });

  if (!company) {
    notFound();
  }

  const joinedDate = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(company.createdAt);

  return (
    <div className="min-h-screen bg-[#f5f7fc] text-slate-800">

      {/* Header */}
      <header className="flex min-h-[78px] items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">

        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Building2 size={22} />
          </div>

          <div>
            <h1 className="text-lg font-bold text-slate-900">
              AWFI
            </h1>
            <p className="text-xs text-slate-500">
              Company Portal
            </p>
          </div>
        </div>

        <Link
          href="/client-dashboard/company"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
        >
          <ArrowLeft size={17} />
          <span className="hidden sm:inline">Back to Dashboard</span>
          <span className="sm:hidden">Back</span>
        </Link>
      </header>

      <main className="mx-auto max-w-5xl space-y-7 p-5 sm:p-8">

        {/* Heading */}
        <section>
          <p className="text-sm font-medium text-blue-600">
            Company Workspace
          </p>

          <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            Settings
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Manage your account security and account information.
          </p>
        </section>

        {/* Account Summary */}
        <section className="rounded-2xl bg-gradient-to-r from-[#102c69] via-[#1749a4] to-[#3478e8] p-6 text-white shadow-sm sm:p-8">

          <div className="flex items-center gap-4">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-white/15">
              <Settings size={28} />
            </div>

            <div>
              <h3 className="text-xl font-bold">
                Account Settings
              </h3>

              <p className="mt-1 text-sm text-blue-100">
                {company.companyName}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <span className="rounded-full bg-white/15 px-3 py-2 text-xs">
              {company.isActive ? "Active Account" : "Inactive Account"}
            </span>

            <span className="rounded-full bg-white/15 px-3 py-2 text-xs">
              Registered {joinedDate}
            </span>
          </div>
        </section>

        {/* Account Details */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <UserRound size={21} />
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Account Information
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Your registered account details.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-6 p-5 sm:grid-cols-2 sm:p-6">

            <div>
              <p className="text-xs font-medium text-slate-400">
                Company Name
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Building2 size={17} className="text-blue-600" />
                {company.companyName}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-400">
                Contact Person
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
                <UserRound size={17} className="text-blue-600" />
                {company.contactPerson}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-400">
                Registered Email
              </p>
              <p className="mt-2 flex items-center gap-2 break-all text-sm font-semibold text-slate-800">
                <Mail size={17} className="shrink-0 text-blue-600" />
                {company.email}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-400">
                Registration Date
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-slate-800">
                <CalendarDays size={17} className="text-blue-600" />
                {joinedDate}
              </p>
            </div>

          </div>
        </section>

        {/* Password Settings */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <LockKeyhole size={21} />
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Change Password
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Update your password to keep your account secure.
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6">
            <PasswordForm />
          </div>
        </section>

        {/* Security Information */}
        <section className="flex items-start gap-3 rounded-2xl border border-green-200 bg-green-50 p-5">
          <ShieldCheck size={22} className="mt-0.5 shrink-0 text-green-600" />

          <div>
            <h3 className="font-semibold text-green-800">
              Account Security
            </h3>

            <p className="mt-1 text-sm leading-6 text-green-700">
              Your password is stored as a secure hash. Never share your
              password with anyone. Use a strong password that you do not
              use on other websites.
            </p>
          </div>
        </section>

        {/* Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 py-5 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} AWFI Intelligence Private Limited
          </p>
          <p>Company Portal</p>
        </footer>

      </main>
    </div>
  );
}
