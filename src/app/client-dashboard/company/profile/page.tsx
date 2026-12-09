
import { auth } from "@/auth";
import { prisma } from "../../../../../lib/prisma";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  ArrowLeft,
  ShieldCheck,
  CalendarDays,
  UserRound,
} from "lucide-react";

import ProfileForm from "./ProfileForm";

export const dynamic = "force-dynamic";

export default async function CompanyProfilePage() {
  // 1. Check authentication
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  // 2. Only companies can access this page
  if (session.user.role !== "COMPANY") {
    redirect("/auth/redirect");
  }

  // 3. Fetch logged-in company
  const company = await prisma.company.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      id: true,
      companyName: true,
      contactPerson: true,
      email: true,
      phone: true,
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

        {/* Page Heading */}
        <section>
          <p className="text-sm font-medium text-blue-600">
            Company Workspace
          </p>

          <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            My Profile
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            View and update your registered company information.
          </p>
        </section>

        {/* Company Summary */}
        <section className="rounded-2xl bg-gradient-to-r from-[#102c69] via-[#1749a4] to-[#3478e8] p-6 text-white shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center gap-5">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-white/15">
              <Building2 size={32} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-xl font-bold sm:text-2xl">
                {company.companyName}
              </h3>

              <p className="mt-1 text-sm text-blue-100">
                {company.contactPerson}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                  <ShieldCheck size={14} />
                  {company.isActive ? "Active Account" : "Inactive Account"}
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
                  <CalendarDays size={14} />
                  Joined {joinedDate}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Profile Form */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5 sm:p-7">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <UserRound size={22} />
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Company Information
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Update your company and contact details.
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-7">
            <ProfileForm
              company={{
                companyName: company.companyName,
                contactPerson: company.contactPerson,
                email: company.email,
                phone: company.phone,
              }}
            />
          </div>
        </section>

        {/* Account Information */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="font-bold text-slate-900">
            Account Information
          </h3>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-slate-400">
                Account Type
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-800">
                Company
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-400">
                Account Status
              </p>
              <p className={`mt-2 text-sm font-semibold ${
                company.isActive ? "text-green-600" : "text-red-600"
              }`}>
                {company.isActive ? "Active" : "Inactive"}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-400">
                Registration Date
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-800">
                {joinedDate}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-400">
                Company ID
              </p>
              <p className="mt-2 break-all text-sm font-semibold text-slate-800">
                {company.id}
              </p>
            </div>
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
