
import Link from "next/link";
import { auth } from "@/auth";
import  { prisma }  from "../../../../lib/prisma";
import { redirect } from "next/navigation";

type Props = {
  searchParams: Promise<{
    q?: string;
    status?: string;
  }>;
};

const statusStyles: Record<string, string> = {
  DRAFT: "bg-yellow-100 text-yellow-800",
  PUBLISHED: "bg-green-100 text-green-800",
  CLOSED: "bg-red-100 text-red-800",
};

export default async function JobsPage({ searchParams }: Props) {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "ADMIN") {
    redirect("/login");
  }

  const params = await searchParams;
  const q = params.q?.trim() || "";
  const status = params.status || "";

  const validStatus = ["DRAFT", "PUBLISHED", "CLOSED"].includes(status)
    ? status
    : undefined;

  const jobs = await prisma.job.findMany({
    where: {
      ...(validStatus ? { status: validStatus as "DRAFT" | "PUBLISHED" | "CLOSED" } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q } },
              { department: { contains: q } },
              { location: { contains: q } },
            ],
          }
        : {}),
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const totalJobs = await prisma.job.count();
  const publishedJobs = await prisma.job.count({
    where: { status: "PUBLISHED" },
  });
  const draftJobs = await prisma.job.count({
    where: { status: "DRAFT" },
  });
  const closedJobs = await prisma.job.count({
    where: { status: "CLOSED" },
  });

  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Jobs Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage all AI WorksForce career opportunities.
          </p>
        </div>

        <Link
          href="/admin-dashboard/jobs/new"
          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
        >
          + Add New Job
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: "Total Jobs", count: totalJobs },
          { label: "Published", count: publishedJobs },
          { label: "Drafts", count: draftJobs },
          { label: "Closed", count: closedJobs },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-950"
          >
            <p className="text-sm text-gray-500">{item.label}</p>
            <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
              {item.count}
            </p>
          </div>
        ))}
      </div>

      <form
        action="/admin-dashboard/jobs"
        method="GET"
        className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-950 sm:flex-row"
      >
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search job title, department or location..."
          className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        />

        <select
          name="status"
          defaultValue={status}
          className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-white"
        >
          <option value="">All Statuses</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
          <option value="CLOSED">Closed</option>
        </select>

        <button
          type="submit"
          className="rounded-lg bg-gray-900 px-5 py-3 text-sm font-medium text-white hover:bg-gray-700 dark:bg-blue-600 dark:hover:bg-blue-700"
        >
          Search
        </button>

        <Link
          href="/admin-dashboard/jobs"
          className="rounded-lg border border-gray-300 px-5 py-3 text-center text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
        >
          Reset
        </Link>
      </form>

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
        <div className="border-b border-gray-200 px-5 py-4 dark:border-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            All Job Listings ({jobs.length})
          </h2>
        </div>

        {jobs.length === 0 ? (
          <div className="p-12 text-center">
            <h3 className="font-semibold text-gray-900 dark:text-white">
              No jobs found
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Add a new job or change your search filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 dark:bg-gray-900">
                <tr>
                  <th className="px-5 py-4 font-medium">Job Title</th>
                  <th className="px-5 py-4 font-medium">Department</th>
                  <th className="px-5 py-4 font-medium">Location</th>
                  <th className="px-5 py-4 font-medium">Type</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Created</th>
                  <th className="px-5 py-4 text-right font-medium">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {job.title}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {job.slug}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                      {job.department}
                    </td>

                    <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                      {job.location}
                    </td>

                    <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                      {job.type}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          statusStyles[job.status] || "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {job.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-500">
                      {job.createdAt.toLocaleDateString("en-IN")}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/admin-dashboard/jobs/${job.id}/edit`}
                        className="font-medium text-blue-600 hover:text-blue-800"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
