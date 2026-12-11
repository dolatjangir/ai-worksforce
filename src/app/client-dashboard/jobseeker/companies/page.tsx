
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "../../../../../lib/prisma";
import {
  Building2,
  BriefcaseBusiness,
  CalendarDays,
  Code2,
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function JobseekerCompaniesPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  if (session.user.role !== "JOBSEEKER") {
    redirect("/auth/redirect");
  }

  // Fetch active companies.
  // Email and phone are intentionally excluded.
  const companies = await prisma.company.findMany({
    where: {
      isActive: true,
    },
    select: {
      id: true,
      companyName: true,
      contactPerson: true,
      projectTitle: true,
      projectDescription: true,
      expertSkillsRequired: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="min-h-screen bg-[#f5f7fc] p-5 sm:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Page Heading */}
        <div>
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <Building2 size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Registered Companies
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Explore companies and their project opportunities.
              </p>
            </div>
          </div>
        </div>

        {/* Company Count */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">
            Total Active Companies
          </p>
          <h2 className="mt-2 text-3xl font-bold text-blue-600">
            {companies.length}
          </h2>
        </div>

        {/* Companies List */}
        {companies.length > 0 ? (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {companies.map((company) => (
              <div
                key={company.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                {/* Company Name */}
                <div className="flex items-start gap-3">
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <Building2 size={23} />
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-lg font-bold text-slate-900">
                      {company.companyName}
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      Registered Company
                    </p>
                  </div>
                </div>

                {/* Project Details */}
                <div className="mt-6 space-y-4">

                  <div>
                    <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      <BriefcaseBusiness size={15} />
                      Project Title
                    </p>

                    <p className="mt-2 text-sm font-semibold text-slate-800">
                      {company.projectTitle || "Not provided"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Project Description
                    </p>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                      {company.projectDescription || "No description provided."}
                    </p>
                  </div>

                  <div>
                    <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      <Code2 size={15} />
                      Required Skills
                    </p>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                      {company.expertSkillsRequired || "Not specified"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Contact Person
                    </p>

                    <p className="mt-2 text-sm font-medium text-slate-800">
                      {company.contactPerson || "Not provided"}
                    </p>
                  </div>

                </div>

                {/* Registration Date */}
                <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                  <CalendarDays size={15} />
                  Registered on{" "}
                  {new Intl.DateTimeFormat("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  }).format(company.createdAt)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <Building2 className="mx-auto size-12 text-slate-300" />

            <h3 className="mt-4 text-lg font-semibold text-slate-800">
              No Companies Available
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              There are currently no active registered companies.
            </p>
          </div>
        )}

      </div>
    </div>
  );
}
