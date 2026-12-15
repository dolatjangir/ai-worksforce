
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "../../../../lib/prisma";
import { redirect } from "next/navigation";

type Props = {
  searchParams: Promise<{
    q?: string;
    status?: string;
  }>;
};

const statusStyles: Record<string, string> = {
  DRAFT: "bg-amber-50 text-amber-700 border border-amber-200",
  PUBLISHED: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  CLOSED: "bg-red-50 text-red-700 border border-red-200",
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
      ...(validStatus
        ? { status: validStatus as "DRAFT" | "PUBLISHED" | "CLOSED" }
        : {}),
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
    <div className="min-h-screen space-y-7 bg-[#f5f7fc] p-4 text-slate-800 md:p-8">

      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Jobs Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage all AI WorksForce career opportunities.
          </p>
        </div>

        <Link
          href="/admin-dashboard/jobs/new"
          className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          + Add New Job
        </Link>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">

        {[
          {
            label: "Total Jobs",
            count: totalJobs,
            color: "text-blue-600",
            bg: "bg-blue-50",
          },
          {
            label: "Published",
            count: publishedJobs,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
          },
          {
            label: "Drafts",
            count: draftJobs,
            color: "text-amber-600",
            bg: "bg-amber-50",
          },
          {
            label: "Closed",
            count: closedJobs,
            color: "text-red-600",
            bg: "bg-red-50",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                {item.label}
              </p>

              <span className={`rounded-lg p-2 ${item.bg}`}>
                <span className={`block size-2 rounded-full ${item.color.replace("text-", "bg-")}`} />
              </span>
            </div>

            <p className={`mt-4 text-3xl font-bold ${item.color}`}>
              {item.count}
            </p>
          </div>
        ))}

      </div>

      {/* Search and Filters */}
      <form
        action="/admin-dashboard/jobs"
        method="GET"
        className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row"
      >
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search job title, department or location..."
          className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
        />

        <select
          name="status"
          defaultValue={status}
          className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="">All Statuses</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
          <option value="CLOSED">Closed</option>
        </select>

        <button
          type="submit"
          className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Search
        </button>

        <Link
          href="/admin-dashboard/jobs"
          className="rounded-xl border border-slate-200 px-5 py-3 text-center text-sm font-medium text-slate-600 transition hover:bg-slate-50"
        >
          Reset
        </Link>
      </form>

      {/* Jobs Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-5">
          <div>
            <h2 className="font-bold text-slate-900">
              All Job Listings
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Manage and update your career opportunities.
            </p>
          </div>

          <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
            {jobs.length} Jobs
          </span>
        </div>

        {jobs.length === 0 ? (
          <div className="p-12 text-center">
            <h3 className="font-semibold text-slate-900">
              No jobs found
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Add a new job or change your search filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">

              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Job Title</th>
                  <th className="px-5 py-4 font-semibold">Department</th>
                  <th className="px-5 py-4 font-semibold">Location</th>
                  <th className="px-5 py-4 font-semibold">Type</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Created</th>
                  <th className="px-5 py-4 text-right font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">

                {jobs.map((job) => (
                  <tr
                    key={job.id}
                    className="transition hover:bg-slate-50/80"
                  >
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-900">
                        {job.title}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {job.slug}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {job.department}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {job.location}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {job.type}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
                          statusStyles[job.status] ||
                          "border border-slate-200 bg-slate-50 text-slate-700"
                        }`}
                      >
                        {job.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-slate-500">
                      {job.createdAt.toLocaleDateString("en-IN")}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/admin-dashboard/jobs/${job.id}/edit`}
                        className="inline-flex rounded-lg bg-blue-50 px-4 py-2 font-semibold text-blue-700 transition hover:bg-blue-100"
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
