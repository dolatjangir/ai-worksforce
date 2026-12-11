
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "../../../../../lib/prisma";
import {
  Users,
  UserRound,
  Mail,
  Phone,
  GraduationCap,
  BriefcaseBusiness,
  Code2,
  FileText,
  CalendarDays,
  Building2,
  Download,
  Eye,
} from "lucide-react";

export const dynamic = "force-dynamic";

function getSkills(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value.filter(
    (item): item is string => typeof item === "string"
  );
}

function getProjectDetails(value: unknown): {
  title: string;
  description: string;
}[] {
  if (!Array.isArray(value)) return [];

  return value.map((item, index) => {
    if (
      typeof item === "object" &&
      item !== null &&
      !Array.isArray(item)
    ) {
      const project = item as Record<string, unknown>;

      return {
        title:
          typeof project.title === "string"
            ? project.title
            : `Project ${index + 1}`,
        description:
          typeof project.description === "string"
            ? project.description
            : "No description available.",
      };
    }

    return {
      title: `Project ${index + 1}`,
      description: "No description available.",
    };
  });
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default async function CompanyJobseekersPage() {
  // Authenticate company
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  if (session.user.role !== "COMPANY") {
    redirect("/auth/redirect");
  }

  // Confirm company account exists and is active
  const company = await prisma.company.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      id: true,
      isActive: true,
    },
  });

  if (!company || !company.isActive) {
    redirect("/login");
  }

  // Fetch all active jobseekers
  const jobseekers = await prisma.jobseeker.findMany({
    where: {
      isActive: true,
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      profileImage: true,
      qualification: true,
      knowledgeLevel: true,
      skills: true,
      projects: true,
      description: true,
      resumeName: true,
      resumeMimeType: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="min-h-screen bg-[#f5f7fc] p-5 sm:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Page Header */}
        <section className="rounded-2xl bg-gradient-to-r from-[#102c69] via-[#1749a4] to-[#3478e8] p-6 text-white sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-xl bg-white/15">
              <Users size={26} />
            </div>

            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                Jobseeker Directory
              </h1>
              <p className="mt-1 text-sm text-blue-100">
                Explore registered candidates and their professional profiles.
              </p>
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Total Active Jobseekers
              </p>
              <Users className="text-blue-600" size={23} />
            </div>

            <h2 className="mt-3 text-3xl font-bold text-slate-900">
              {jobseekers.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">
                Your Company Account
              </p>
              <Building2 className="text-green-600" size={23} />
            </div>

            <h2 className="mt-3 text-xl font-bold text-slate-900">
              Active
            </h2>
          </div>
        </section>

        {/* Jobseeker Cards */}
        {jobseekers.length > 0 ? (
          <section className="grid gap-5 lg:grid-cols-2">

            {jobseekers.map((jobseeker) => {
              const skills = getSkills(jobseeker.skills);
              const projects = getProjectDetails(jobseeker.projects);

              const resumeUrl =
                `/api/company/jobseekers/${encodeURIComponent(jobseeker.id)}/resume`;

              return (
                <article
                  key={jobseeker.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                >
                  {/* Candidate Header */}
                  <div className="border-b border-slate-100 p-5 sm:p-6">
                    <div className="flex items-start gap-4">

                      {jobseeker.profileImage ? (
                        <img
                          src={jobseeker.profileImage}
                          alt={jobseeker.fullName}
                          className="size-16 shrink-0 rounded-2xl border border-slate-200 object-cover"
                        />
                      ) : (
                        <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                          <UserRound size={30} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h2 className="break-words text-lg font-bold text-slate-900">
                          {jobseeker.fullName}
                        </h2>

                        <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                          <GraduationCap size={16} />
                          {jobseeker.qualification || "Qualification not provided"}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {jobseeker.knowledgeLevel || "Knowledge level not provided"}
                        </p>
                      </div>

                      <span className="shrink-0 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                        Active
                      </span>
                    </div>
                  </div>

                  <div className="space-y-5 p-5 sm:p-6">

                    {/* Contact Information */}
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="flex min-w-0 items-center gap-2 text-sm text-slate-600">
                        <Mail size={16} className="shrink-0 text-blue-600" />
                        <span className="break-all">
                          {jobseeker.email}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-sm text-slate-600">
                        <Phone size={16} className="shrink-0 text-blue-600" />
                        <span>{jobseeker.phone || "Not provided"}</span>
                      </div>
                    </div>

                    {/* Description */}
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wide text-slate-400">
                        About Candidate
                      </h3>

                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                        {jobseeker.description || "No description provided."}
                      </p>
                    </div>

                    {/* Skills */}
                    <div>
                      <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-400">
                        <Code2 size={15} />
                        Skills
                      </h3>

                      {skills.length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-2">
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
                        <p className="mt-2 text-sm text-slate-400">
                          No skills added.
                        </p>
                      )}
                    </div>

                    {/* Projects */}
                    <div>
                      <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-400">
                        <BriefcaseBusiness size={15} />
                        Projects ({projects.length})
                      </h3>

                      {projects.length > 0 ? (
                        <div className="mt-3 space-y-3">
                          {projects.map((project, index) => (
                            <div
                              key={index}
                              className="rounded-xl border border-slate-100 bg-slate-50 p-3"
                            >
                              <h4 className="text-sm font-semibold text-slate-800">
                                {project.title}
                              </h4>

                              <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                                {project.description}
                              </p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-2 text-sm text-slate-400">
                          No projects added.
                        </p>
                      )}
                    </div>

                    {/* Resume */}
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white text-blue-600">
                            <FileText size={21} />
                          </div>

                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-800">
                              Resume
                            </p>

                            <p className="max-w-[200px] truncate text-xs text-slate-500">
                              {jobseeker.resumeName || "No resume uploaded"}
                            </p>
                          </div>
                        </div>

                        {jobseeker.resumeName ? (
                          <div className="flex flex-wrap gap-2">
                            <a
                              href={resumeUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                            >
                              <Eye size={15} />
                              View Resume
                            </a>

                            <a
                              href={`${resumeUrl}?download=true`}
                              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                            >
                              <Download size={15} />
                              Download
                            </a>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Not available
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Registration Date */}
                    <div className="flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-400">
                      <CalendarDays size={15} />
                      Registered on {formatDate(jobseeker.createdAt)}
                    </div>

                  </div>
                </article>
              );
            })}

          </section>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <Users className="mx-auto size-12 text-slate-300" />

            <h2 className="mt-4 text-lg font-bold text-slate-800">
              No Jobseekers Found
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              There are currently no active registered jobseekers.
            </p>
          </div>
        )}

      </div>
    </div>
  );
}
