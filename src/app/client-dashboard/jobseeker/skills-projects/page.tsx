
import { auth } from "@/auth";
import { prisma } from "../../../../../lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import SkillsProjectsForm from "./SkillsProjectsForm";

export default async function JobseekerSkillsProjectsPage() {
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
      skills: true,
      projects: true,
    },
  });

  if (!jobseeker) {
    redirect("/login");
  }

  const initialSkills = Array.isArray(jobseeker.skills)
    ? jobseeker.skills.filter(
        (item): item is string => typeof item === "string"
      )
    : [];

  const initialProjects = Array.isArray(jobseeker.projects)
    ? jobseeker.projects.flatMap((item) => {
        if (
          item !== null &&
          typeof item === "object" &&
          !Array.isArray(item)
        ) {
          const title = item.title;
          const description = item.description;

          if (typeof title === "string") {
            return [
              {
                title,
                description:
                  typeof description === "string" ? description : "",
              },
            ];
          }
        }

        return [];
      })
    : [];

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
            Skills & Projects
          </span>
        </div>

        {/* Page Heading */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
            Skills & Projects
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Showcase your skills and projects to help employers understand
            your experience.
          </p>
        </div>

        {/* Candidate Information */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
            Jobseeker
          </p>
          <h2 className="mt-1 text-lg font-bold text-gray-900">
            {jobseeker.fullName}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Keep your skills and projects updated for your job applications.
          </p>
        </div>

        {/* Skills and Projects Form */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <SkillsProjectsForm
            initialSkills={initialSkills}
            initialProjects={initialProjects}
          />
        </div>

        {/* Navigation */}
        <div className="flex flex-wrap justify-between gap-3">
          <Link
            href="/client-dashboard/jobseeker/profile"
            className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            ← My Profile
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
