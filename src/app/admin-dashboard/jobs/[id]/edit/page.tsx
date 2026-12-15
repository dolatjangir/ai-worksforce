
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, BriefcaseBusiness } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "../../../../../../lib/prisma";
import JobForm from "../../JobForm";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function EditJobPage({ params }: Props) {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "ADMIN") {
    redirect("/login");
  }

  const { id } = await params;

  const job = await prisma.job.findUnique({
    where: { id },
  });

  if (!job) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#f5f7fc] p-4 md:p-8">

      <div className="mx-auto max-w-5xl space-y-6">

        {/* Page Heading */}
        <div>
          <Link
            href="/admin-dashboard/jobs"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
          >
            <ArrowLeft size={16} />
            Back to Jobs
          </Link>

          <div className="flex items-center gap-3">

            <div className="flex size-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <BriefcaseBusiness size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Edit Job
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Update the job details and publishing status.
              </p>
            </div>

          </div>
        </div>

        {/* Edit Form */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-8">

          <JobForm job={job} />

        </div>

      </div>
    </div>
  );
}
