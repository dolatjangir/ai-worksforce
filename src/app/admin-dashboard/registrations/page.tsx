import { auth } from "@/auth";
import { prisma } from "../../../../lib/prisma";
import { redirect } from "next/navigation";
import RegistrationsTable from "./RegistrationsTable";

export default async function AdminRegistrationsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/auth/redirect");
  }

  const [companies, jobseekers] = await Promise.all([
    prisma.company.findMany({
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
      orderBy: {
        createdAt: "desc",
      },
    }),

    prisma.jobseeker.findMany({
      // Only approved candidates are listed here.
      where: {
        approvalStatus: "APPROVED",
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        qualification: true,
        knowledgeLevel: true,
        description: true,
        adminComment: true,
        resumeViewLink: true,
        profileImage: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
  ]);

  const companyData = companies.map((company) => ({
    ...company,
     projectTitle: company.projectTitle ?? "",
  projectDescription: company.projectDescription ?? "",
  expertSkillsRequired: company.expertSkillsRequired ?? "",
    createdAt: company.createdAt.toISOString(),
  }));

  const jobseekerData = jobseekers.map((jobseeker) => ({
    ...jobseeker,
    qualification: jobseeker.qualification ?? "",
    knowledgeLevel: jobseeker.knowledgeLevel ?? "",
    description: jobseeker.description ?? "",
    createdAt: jobseeker.createdAt.toISOString(),
  }));

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div>
          <p className="text-sm font-medium text-blue-600">
            Admin Dashboard / User Management
          </p>

          <h1 className="mt-2 text-2xl font-bold text-gray-900 md:text-3xl">
            Registered Users
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Create, view, update, and manage all registered companies
            and jobseekers.
          </p>
        </div>

        <RegistrationsTable
          companies={companyData}
          jobseekers={jobseekerData}
        />
      </div>
    </div>
  );
}