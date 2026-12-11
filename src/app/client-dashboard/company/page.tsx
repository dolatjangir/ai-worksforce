
import { auth, signOut } from "@/auth";

import { redirect } from "next/navigation";

import {
  LayoutDashboard,
  Building2,
  UserRound,
  BriefcaseBusiness,
  Settings,
  LogOut,
  Mail,
  Phone,
  CalendarDays,
  FileText,
  CheckCircle2,
  Clock3,
  Users,
  Sparkles,
} from "lucide-react";
import { prisma } from "../../../../lib/prisma";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function CompanyDashboard() {
  const session = await auth();

  // Check login
  if (!session?.user) {
    redirect("/login");
  }

  // Only COMPANY can access this dashboard
  if (session.user.role !== "COMPANY") {
    redirect("/auth/redirect");
  }

  // Fetch the logged-in company's information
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
      projectTitle: true,
      projectDescription: true,
      expertSkillsRequired: true,
      isActive: true,
      createdAt: true,
    },
  });

  if (!company) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md rounded-2xl border bg-white p-8 text-center shadow-sm">
          <Building2 className="mx-auto mb-4 size-12 text-blue-600" />
          <h1 className="text-xl font-bold text-slate-900">
            Company Profile Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            We could not find your company account. Please contact support.
          </p>
        </div>
      </div>
    );
  }

  const joinedDate = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(company.createdAt);

  const skills = (company.expertSkillsRequired || "")
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);

  async function handleLogout() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }

  return (
    <div className="flex min-h-screen bg-[#f5f7fc] text-slate-800">

      {/* Sidebar */}
      <aside className="hidden w-[260px] shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">

        <div className="flex h-[78px] items-center gap-3 border-b border-slate-100 px-6">
          <div className="flex size-10 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Building2 size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              AWFI
            </h2>
            <p className="text-xs text-slate-500">
              Company Portal
            </p>
          </div>
        </div>

        <div className="px-4 py-6">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <nav className="space-y-1">
            <Link
              href="/client-dashboard/company"
              className="flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700"
            >
              <LayoutDashboard size={19} />
              Dashboard
            </Link>

           <Link
  href="/client-dashboard/company/profile"
  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
>
  <UserRound size={19} />
  My Profile
</Link>

<Link
  href="/client-dashboard/company/projects"
  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
>
  <BriefcaseBusiness size={19} />
  Projects
</Link>
<Link href="/client-dashboard/company/jobseekers">
  <div className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-700 transition hover:bg-blue-50 hover:text-blue-700">
    <Users size={19} />
    Jobseeker Directory
  </div>
</Link>
<Link
  href="/client-dashboard/company/settings"
  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
>
  <Settings size={19} />
  Settings
</Link>
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-100 p-4">
          <form action={handleLogout}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              <LogOut size={19} />
              Logout
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1">

        {/* Header */}
        <header className="flex min-h-[78px] items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 sm:px-8">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Company Dashboard
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Welcome back, {company.contactPerson}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {company.companyName}
              </p>
              <p className="text-xs text-slate-500">
                Company Account
              </p>
            </div>

            <div className="flex size-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
              {company.companyName.charAt(0).toUpperCase()}
            </div>

            <form action={handleLogout} className="lg:hidden">
              <button
                type="submit"
                aria-label="Logout"
                className="rounded-lg p-2 text-red-600 hover:bg-red-50"
              >
                <LogOut size={20} />
              </button>
            </form>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] space-y-7 p-5 sm:p-8">

          {/* Welcome Section */}
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#102c69] via-[#1749a4] to-[#3478e8] p-6 text-white sm:p-9">
            <div className="relative z-10 max-w-2xl">
              <div className="mb-4 flex items-center gap-2 text-sm text-blue-100">
                <Sparkles size={17} />
                Company Workspace
              </div>

              <h2 className="text-2xl font-bold sm:text-3xl">
                Welcome, {company.contactPerson}!
              </h2>

              <p className="mt-3 max-w-lg text-sm leading-6 text-blue-100">
                Manage your company information and keep your business
                profile updated from one place.
              </p>

              <div className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2 text-sm">
                <Building2 size={17} />
                {company.companyName}
              </div>
            </div>

            <Building2 className="absolute -right-5 -bottom-12 size-64 text-white/10" />
          </section>

          {/* Overview Cards */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Account Status</p>
                <CheckCircle2 className="text-green-600" size={22} />
              </div>

              <h3 className="mt-4 text-2xl font-bold text-slate-900">
                {company.isActive ? "Active" : "Inactive"}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Current account status
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Account Type</p>
                <Building2 className="text-blue-600" size={22} />
              </div>

              <h3 className="mt-4 text-2xl font-bold text-slate-900">
                Company
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Registered business account
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:col-span-2 xl:col-span-1">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Registration Date</p>
                <CalendarDays className="text-purple-600" size={22} />
              </div>

              <h3 className="mt-4 text-xl font-bold text-slate-900">
                {joinedDate}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Your account creation date
              </p>
            </div>

          </section>

          {/* Company Information */}
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Company Information
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Your registered company details
                </p>
              </div>

              <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                Profile Overview
              </span>
            </div>

            <div className="grid gap-x-10 gap-y-6 p-5 sm:grid-cols-2 sm:p-6">

              <div>
                <p className="text-xs font-medium text-slate-400">
                  Company Name
                </p>
                <p className="mt-2 flex items-center gap-2 font-semibold text-slate-800">
                  <Building2 size={17} className="text-blue-600" />
                  {company.companyName}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400">
                  Contact Person
                </p>
                <p className="mt-2 flex items-center gap-2 font-semibold text-slate-800">
                  <UserRound size={17} className="text-blue-600" />
                  {company.contactPerson}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400">
                  Email Address
                </p>
                <p className="mt-2 flex items-center gap-2 break-all font-semibold text-slate-800">
                  <Mail size={17} className="shrink-0 text-blue-600" />
                  {company.email}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400">
                  Phone Number
                </p>
                <p className="mt-2 flex items-center gap-2 font-semibold text-slate-800">
                  <Phone size={17} className="text-blue-600" />
                  {company.phone}
                </p>
              </div>

            </div>
          </section>

          {/* Project Information */}
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="border-b border-slate-100 p-5 sm:p-6">
              <h2 className="text-lg font-bold text-slate-900">
                Project Information
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Details submitted during registration
              </p>
            </div>

            <div className="space-y-6 p-5 sm:p-6">

              <div>
                <p className="text-xs font-medium text-slate-400">
                  Project Title
                </p>
                <p className="mt-2 flex items-center gap-2 font-semibold text-slate-800">
                  <FileText size={17} className="text-blue-600" />
                  {company.projectTitle || "Not provided"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400">
                  Project Description
                </p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                  {company.projectDescription || "No project description added."}
                </p>
              </div>

              <div>
                <p className="mb-3 text-xs font-medium text-slate-400">
                  Required Skills
                </p>

                {skills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill, index) => (
                      <span
                        key={`${skill}-${index}`}
                        className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">
                    No skills added.
                  </p>
                )}
              </div>

            </div>
          </section>

          {/* Footer */}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 py-5 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} AWFI Intelligence Private Limited</p>
            <p>Company Portal</p>
          </footer>

        </div>
      </main>
    </div>
  );
}
