
import { auth, signOut } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "../../../../lib/prisma";
import CompanySidebar from "./CompanySidebar";
import { LogOut } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CompanyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  if (session.user.role !== "COMPANY") {
    redirect("/auth/redirect");
  }

  const company = await prisma.company.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      companyName: true,
      contactPerson: true,
    },
  });

  if (!company) {
    redirect("/login");
  }

  async function handleLogout() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }

  return (
    <div className="flex min-h-screen w-full bg-[#f5f7fc] text-slate-800">

      {/* Sidebar */}
      <CompanySidebar />

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* Sticky Header */}
        <header className="sticky top-0 z-40 flex min-h-[78px] shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 sm:px-8">

          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Company Portal
            </h1>

            <p className="mt-1 text-xs text-slate-500">
              Welcome back, {company.contactPerson}
            </p>
          </div>

          <div className="flex items-center gap-3">

            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {company.companyName}
              </p>

              <p className="text-xs text-slate-500">
                Company Account
              </p>
            </div>

            <div className="flex size-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
              {company.companyName.charAt(0).toUpperCase()}
            </div>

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

        {/* Route Content */}
        <main className="min-w-0 flex-1">
          {children}
        </main>

      </div>
    </div>
  );
}
