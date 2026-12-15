
import { auth, signOut } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "../../../../lib/prisma";
import JobseekerSidebar from "./JobseekerSidebar";
import { LogOut } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function JobseekerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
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
      profileImage: true,
    },
  });

  if (!jobseeker) {
    redirect("/login");
  }

  async function handleLogout() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }

  return (
    <div className="flex min-h-screen w-full bg-[#f5f7fc] text-slate-800">

      {/* Persistent Sidebar */}
      <JobseekerSidebar />

      {/* Main Area */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* Shared Header */}
        <header className="sticky top-0 z-40 flex min-h-[78px] shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 sm:px-8">

          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Jobseeker Portal
            </h1>

            <p className="mt-1 text-xs text-slate-500">
              Welcome back, {jobseeker.fullName}
            </p>
          </div>

          <div className="flex items-center gap-3">

            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {jobseeker.fullName}
              </p>

              <p className="text-xs text-slate-500">
                Jobseeker Account
              </p>
            </div>

            {jobseeker.profileImage ? (
              <img
                src={jobseeker.profileImage}
                alt="Profile"
                className="size-10 rounded-full border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex size-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                {jobseeker.fullName.charAt(0).toUpperCase()}
              </div>
            )}

            <form action={handleLogout}>
              <button
                type="submit"
                aria-label="Logout"
                className="rounded-lg p-2 text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={20} />
              </button>
            </form>

          </div>
        </header>

        {/* Current Route */}
        <main className="min-w-0 flex-1">
          {children}
        </main>

      </div>
    </div>
  );
}
