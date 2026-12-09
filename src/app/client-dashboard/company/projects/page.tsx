
import { auth } from "@/auth";
import { prisma } from "../../../../../lib/prisma";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";

import {
  Building2,
  ArrowLeft,
  BriefcaseBusiness,
  FileText,
  Code2,
  CalendarDays,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

import ProjectsForm from "./ProjectsForm";

export const dynamic = "force-dynamic";

export default async function CompanyProjectsPage() {
  // 1. Authentication
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  // 2. Company role protection
  if (session.user.role !== "COMPANY") {
    redirect("/auth/redirect");
  }

  // 3. Fetch logged-in company's project information
  const company = await prisma.company.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      id: true,
      companyName: true,
      contactPerson: true,
      projectTitle: true,
      projectDescription: true,
      expertSkillsRequired: true,
      createdAt: true,
      isActive: true,
    },
  });

  if (!company) {
    notFound();
  }

  // 4. Format project skills
  const skills = (company.expertSkillsRequired || "")
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);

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
            Projects
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Manage your project details, requirements and required skills.
          </p>
        </section>

        {/* Project Summary */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#102c69] via-[#1749a4] to-[#3478e8] p-6 text-white shadow-sm sm:p-8">

          <div className="relative z-10">
            <div className="mb-4 flex items-center gap-2 text-sm text-blue-100">
              <Sparkles size={17} />
              Company Project Workspace
            </div>

            <h3 className="text-2xl font-bold sm:text-3xl">
              {company.projectTitle || "Your Project"}
            </h3>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-blue-100">
              {company.projectDescription ||
                "Add your project description to explain your requirements."}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-3 py-2 text-xs">
                <Building2 size={15} />
                {company.companyName}
              </span>

              <span className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-3 py-2 text-xs">
                <CalendarDays size={15} />
                Registered {joinedDate}
              </span>
            </div>
          </div>

          <BriefcaseBusiness className="absolute -right-5 -bottom-12 size-64 text-white/10" />
        </section>

        {/* Overview Cards */}
        <section className="grid gap-4 sm:grid-cols-2">

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Project Information
              </p>

              <FileText size={22} className="text-blue-600" />
            </div>

            <h3 className="mt-4 text-xl font-bold text-slate-900">
              {company.projectTitle ? "Added" : "Not Added"}
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Project title and description
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Required Skills
              </p>

              <Code2 size={22} className="text-purple-600" />
            </div>

            <h3 className="mt-4 text-xl font-bold text-slate-900">
              {skills.length} Skills
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Skills listed for this project
            </p>
          </div>

        </section>

        {/* Current Skills Preview */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <Code2 size={21} />
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Required Skills
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Skills currently listed for your project
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6">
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
                No required skills added yet.
              </p>
            )}
          </div>

        </section>

        {/* Edit Project Form */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-5 sm:p-7">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <BriefcaseBusiness size={22} />
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Manage Project Information
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Edit and save your project requirements.
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-7">
            <ProjectsForm
              project={{
                projectTitle: company.projectTitle || "",
                projectDescription: company.projectDescription || "",
                expertSkillsRequired: company.expertSkillsRequired || "",
              }}
            />
          </div>

        </section>

        {/* Account Status */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <div>
            <h3 className="font-bold text-slate-900">
              Company Account Status
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Your current company account status.
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${
              company.isActive
                ? "bg-green-50 text-green-700"
                : "bg-red-50 text-red-700"
            }`}
          >
            <CheckCircle2 size={15} />
            {company.isActive ? "Active" : "Inactive"}
          </span>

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
