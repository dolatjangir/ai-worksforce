
import { auth } from "@/auth";
import { prisma } from "../../../../../lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import ResumeForm from "./ResumeForm";

export default async function JobseekerResumePage() {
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
      resume: true,
      resumeName: true,
      resumeSize: true,
      resumeViewLink: true,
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
            My Resume
          </span>
        </div>

        {/* Heading */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
            My Resume
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Upload and manage your professional resume.
          </p>
        </div>

        {/* Jobseeker Info */}
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
            Jobseeker
          </p>
          <h2 className="mt-1 text-lg font-bold text-gray-900">
            {jobseeker.fullName}
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Keep your resume updated so employers can review your profile.
          </p>
        </div>

        {/* Resume Management */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <ResumeForm
            resumeName={jobseeker.resumeName || ""}
            resumeSize={jobseeker.resumeSize}
            resumeViewLink={
              jobseeker.resumeViewLink || jobseeker.resume || ""
            }
          />
        </div>

        {/* Navigation */}
        <div className="flex flex-wrap justify-between gap-3">
          <Link
            href="/client-dashboard/jobseeker/skills-projects"
            className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            ← Skills & Projects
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
