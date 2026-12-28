import { notFound } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  GraduationCap,
  Code2,
  BriefcaseBusiness,
  FolderKanban,
  ExternalLink,
  UserRound,
  CalendarDays,
  MapPin,
} from "lucide-react";
import { prisma } from "../../../../lib/prisma";


export const dynamic = "force-dynamic";

type Project = {
  title?: string;
  name?: string;
  description?: string;
  technologies?: string[];
  skills?: string[];
  link?: string;
  url?: string;
};

function getProjectValue(
  project: unknown,
  key: string
): string | undefined {
  if (
    typeof project === "object" &&
    project !== null &&
    key in project
  ) {
    const value = (project as Record<string, unknown>)[key];

    if (typeof value === "string") {
      return value;
    }
  }

  return undefined;
}

export default async function DeveloperProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Fetch jobseeker from Prisma
  const developer = await prisma.jobseeker.findFirst({
    where: {
      id,
      isActive: true,
      role: "JOBSEEKER",
      approvalStatus: "APPROVED",
    },
    select: {
      id: true,
      fullName: true,
      profileImage: true,
      qualification: true,
      knowledgeLevel: true,
      skills: true,
      projects: true,
      description: true,
      createdAt: true,
    },
  });

  // Show 404 if profile does not exist or is not approved
  if (!developer) {
    notFound();
  }

  // Safely extract skills
  const skills: string[] = Array.isArray(developer.skills)
    ? developer.skills.filter(
        (skill): skill is string =>
          typeof skill === "string"
      )
    : [];

  // Safely extract projects
  const projects: Project[] = Array.isArray(developer.projects)
    ? developer.projects.filter(
        (project): project is Project =>
          typeof project === "object" &&
          project !== null &&
          !Array.isArray(project)
      )
    : [];

  const joinedDate = new Date(
    developer.createdAt
  ).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  return (
    <main className="min-h-screen bg-[#f7faff]">

      {/* HERO */}
      <section className="bg-[#071744] px-5 py-10 md:py-14">

        <div className="mx-auto max-w-6xl">

          <Link
            href="/candidates"
            className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-blue-300 transition hover:text-white"
          >
            <ArrowLeft size={18} />
            Back to Candidates
          </Link>

          <div className="flex flex-col items-center gap-7 sm:flex-row sm:items-center">

            {/* PROFILE IMAGE (4:3, same shape as the register crop box) */}
            <div className="aspect-[4/3] w-56 shrink-0 overflow-hidden rounded-2xl border-4 border-white/10 bg-blue-100 shadow-xl">

              {developer.profileImage ? (
                <img
                  src={developer.profileImage}
                  alt={developer.fullName}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-5xl font-extrabold text-[#0876ed]">
                  {developer.fullName.charAt(0).toUpperCase()}
                </div>
              )}

            </div>

            {/* BASIC INFORMATION */}
            <div className="text-center sm:text-left">

              <span className="inline-flex items-center gap-2 rounded-full bg-blue-500/15 px-3 py-1 text-xs font-bold text-blue-300">
                <UserRound size={14} />
                Candidate Profile
              </span>

              <h1 className="mt-3 text-3xl font-extrabold text-white md:text-4xl">
                {developer.fullName}
              </h1>

              <p className="mt-3 text-base text-slate-300">
                {developer.qualification || "Candidate"}
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-4 text-sm text-slate-300 sm:justify-start">

                {developer.knowledgeLevel && (
                  <span className="flex items-center gap-2">
                    <GraduationCap size={17} className="text-blue-400" />
                    {developer.knowledgeLevel}
                  </span>
                )}

                <span className="flex items-center gap-2">
                  <CalendarDays size={16} className="text-blue-400" />
                  Joined {joinedDate}
                </span>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* PROFILE CONTENT */}
      <section className="mx-auto max-w-6xl px-5 py-12">

        <div className="grid gap-7 lg:grid-cols-3">

          {/* LEFT CONTENT */}
          <div className="space-y-7 lg:col-span-2">

            {/* ABOUT */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-5 flex items-center gap-3">

                <div className="rounded-lg bg-blue-50 p-2.5 text-[#0876ed]">
                  <UserRound size={21} />
                </div>

                <h2 className="text-xl font-extrabold text-[#071744]">
                  About Candidate
                </h2>

              </div>

              <p className="whitespace-pre-line text-sm leading-8 text-slate-600">
                {developer.description ||
                  "This candidate has not added a profile description yet."}
              </p>

            </div>

            {/* EDUCATION */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-5 flex items-center gap-3">

                <div className="rounded-lg bg-blue-50 p-2.5 text-[#0876ed]">
                  <GraduationCap size={21} />
                </div>

                <h2 className="text-xl font-extrabold text-[#071744]">
                  Education & Qualification
                </h2>

              </div>

              <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">

                <h3 className="font-bold text-[#071744]">
                  {developer.qualification || "Not specified"}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  Educational Qualification
                </p>

              </div>

            </div>

            {/* SKILLS */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-5 flex items-center gap-3">

                <div className="rounded-lg bg-blue-50 p-2.5 text-[#0876ed]">
                  <Code2 size={21} />
                </div>

                <h2 className="text-xl font-extrabold text-[#071744]">
                  Technical Skills
                </h2>

              </div>

              {skills.length > 0 ? (

                <div className="flex flex-wrap gap-3">

                  {skills.map((skill, index) => (

                    <span
                      key={`${skill}-${index}`}
                      className="rounded-lg border border-blue-100 bg-[#edf6ff] px-4 py-2 text-sm font-semibold text-[#0876ed]"
                    >
                      {skill}
                    </span>

                  ))}

                </div>

              ) : (

                <p className="text-sm text-slate-500">
                  No skills have been added yet.
                </p>

              )}

            </div>

            {/* PROJECTS */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <div className="mb-5 flex items-center gap-3">

                <div className="rounded-lg bg-blue-50 p-2.5 text-[#0876ed]">
                  <FolderKanban size={21} />
                </div>

                <h2 className="text-xl font-extrabold text-[#071744]">
                  Projects & Portfolio
                </h2>

              </div>

              {projects.length > 0 ? (

                <div className="space-y-4">

                  {projects.map((project, index) => {

                    const title =
                      getProjectValue(project, "title") ||
                      getProjectValue(project, "name") ||
                      `Project ${index + 1}`;

                    const description =
                      getProjectValue(project, "description");

                    const link =
                      getProjectValue(project, "link") ||
                      getProjectValue(project, "url");

                    const technologies =
                      Array.isArray(project.technologies)
                        ? project.technologies
                        : Array.isArray(project.skills)
                          ? project.skills
                          : [];

                    const safeLink =
                      link &&
                      /^https?:\/\//i.test(link)
                        ? link
                        : null;

                    return (

                      <div
                        key={index}
                        className="rounded-xl border border-slate-100 bg-slate-50 p-5"
                      >

                        <div className="flex items-start justify-between gap-3">

                          <div>
                            <h3 className="font-bold text-[#071744]">
                              {title}
                            </h3>

                            {description && (
                              <p className="mt-2 text-sm leading-6 text-slate-500">
                                {description}
                              </p>
                            )}
                          </div>

                          {safeLink && (
                            <a
                              href={safeLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`View ${title}`}
                              className="shrink-0 rounded-lg bg-white p-2 text-[#0876ed] shadow-sm hover:bg-blue-50"
                            >
                              <ExternalLink size={18} />
                            </a>
                          )}

                        </div>

                        {technologies.length > 0 && (

                          <div className="mt-4 flex flex-wrap gap-2">

                            {technologies
                              .filter(
                                (item): item is string =>
                                  typeof item === "string"
                              )
                              .map((tech, techIndex) => (

                                <span
                                  key={techIndex}
                                  className="rounded-md bg-white px-3 py-1 text-xs font-semibold text-slate-600"
                                >
                                  {tech}
                                </span>

                              ))}

                          </div>

                        )}

                      </div>

                    );
                  })}

                </div>

              ) : (

                <p className="text-sm text-slate-500">
                  No projects have been added yet.
                </p>

              )}

            </div>

          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="space-y-6">

            {/* PROFILE SUMMARY */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

              <h2 className="text-lg font-extrabold text-[#071744]">
                Profile Summary
              </h2>

              <div className="mt-5 space-y-5">

                <div className="flex items-start gap-3">

                  <GraduationCap
                    size={19}
                    className="mt-0.5 text-[#0876ed]"
                  />

                  <div>
                    <p className="text-xs text-slate-400">
                      Qualification
                    </p>

                    <p className="mt-1 text-sm font-semibold text-[#071744]">
                      {developer.qualification || "Not specified"}
                    </p>
                  </div>

                </div>

                {developer.knowledgeLevel && (
                  <div className="flex items-start gap-3">

                    <BriefcaseBusiness
                      size={19}
                      className="mt-0.5 text-[#0876ed]"
                    />

                    <div>
                      <p className="text-xs text-slate-400">
                        Knowledge Level
                      </p>

                      <p className="mt-1 text-sm font-semibold text-[#071744]">
                        {developer.knowledgeLevel}
                      </p>
                    </div>

                  </div>
                )}

                <div className="flex items-start gap-3">

                  <Code2
                    size={19}
                    className="mt-0.5 text-[#0876ed]"
                  />

                  <div>
                    <p className="text-xs text-slate-400">
                      Total Skills
                    </p>

                    <p className="mt-1 text-sm font-semibold text-[#071744]">
                      {skills.length} Skills
                    </p>
                  </div>

                </div>

                <div className="flex items-start gap-3">

                  <FolderKanban
                    size={19}
                    className="mt-0.5 text-[#0876ed]"
                  />

                  <div>
                    <p className="text-xs text-slate-400">
                      Total Projects
                    </p>

                    <p className="mt-1 text-sm font-semibold text-[#071744]">
                      {projects.length} Projects
                    </p>
                  </div>

                </div>

              </div>

            </div>

            {/* PROFILE CTA */}
            <div className="rounded-2xl bg-[#071744] p-6">

              <h3 className="text-lg font-extrabold text-white">
                Looking for the right talent?
              </h3>

              <p className="mt-3 text-sm leading-6 text-slate-300">
                Explore more professionals in our talent network
                and discover candidates for your organization.
              </p>

              <Link
                href="/candidates"
                className="mt-5 flex items-center justify-center gap-2 rounded-lg bg-[#0876ed] px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-600"
              >
                Explore More Candidates
                <ArrowLeft size={16} className="rotate-180" />
              </Link>

            </div>

          </aside>

        </div>

      </section>

    </main>
  );
}