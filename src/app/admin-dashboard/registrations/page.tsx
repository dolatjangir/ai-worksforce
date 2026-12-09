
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
        isActive: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    }),

    prisma.jobseeker.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        qualification: true,
        knowledgeLevel: true,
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
    createdAt: company.createdAt.toISOString(),
  }));

  const jobseekerData = jobseekers.map((jobseeker) => ({
    ...jobseeker,
    createdAt: jobseeker.createdAt.toISOString(),
  }));

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Page Heading */}
        <div>
          <p className="text-sm font-medium text-blue-600">
            Admin Dashboard / User Management
          </p>

          <h1 className="mt-2 text-2xl font-bold text-gray-900 md:text-3xl">
            Registered Users
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            View and manage all registered companies and jobseekers.
          </p>
        </div>

        {/* Main Table */}
        <RegistrationsTable
          companies={companyData}
          jobseekers={jobseekerData}
        />

      </div>
    </div>
  );
}
