
import { auth, signOut } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "../../../../lib/prisma";

import {
  LayoutDashboard,
  UserRound,
  GraduationCap,
  BriefcaseBusiness,
  Settings,
  LogOut,
  Mail,
  Phone,
  CalendarDays,
  FileText,
  CheckCircle2,
  Clock3,
  Sparkles,
  FolderKanban,
  Award,
} from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function JobseekerDashboard() {
  // 1. Check login session
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  // 2. Only JOBSEEKER can access this dashboard
  if (session.user.role !== "JOBSEEKER") {
    redirect("/auth/redirect");
  }

  // 3. Fetch logged-in jobseeker's information
  const jobseeker = await prisma.jobseeker.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
      profileImage: true,
      qualification: true,
      knowledgeLevel: true,
      skills: true,
      projects: true,
      resume: true,
      description: true,
      isActive: true,
      createdAt: true,
    },
  });

  // 4. Handle missing profile
  if (!jobseeker) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="max-w-md rounded-2xl border bg-white p-8 text-center shadow-sm">
          <UserRound className="mx-auto mb-4 size-12 text-blue-600" />
          <h1 className="text-xl font-bold text-slate-900">
            Jobseeker Profile Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            We could not find your jobseeker account. Please contact support.
          </p>
        </div>
      </div>
    );
  }

  // 5. Format registration date
  const joinedDate = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(jobseeker.createdAt);

  // 6. Format skills
  const skills: string[] = Array.isArray(jobseeker.skills)
    ? jobseeker.skills.filter(
        (skill): skill is string => typeof skill === "string"
      )
    : [];

  // 7. Format projects
  const projects = Array.isArray(jobseeker.projects)
    ? jobseeker.projects
    : [];

  // 8. Logout action
  async function handleLogout() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }

  return (
    <div className="flex min-h-screen bg-[#f5f7fc] text-slate-800">

      {/* Sidebar */}
      <aside className="hidden w-[260px] shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">

        <div className="flex h-[78px] items-center gap-3 border-b border-slate-100 px-6">
          <div className="flex size-10 items-center justify-center rounded-xl bg-blue-600 text-white">
            <UserRound size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              AWFI
            </h2>
            <p className="text-xs text-slate-500">
              Jobseeker Portal
            </p>
          </div>
        </div>

        <div className="px-4 py-6">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Workspace
          </p>

          <nav className="space-y-1">
            <Link
              href="/client-dashboard/jobseeker"
              className="flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700"
            >
              <LayoutDashboard size={19} />
              Dashboard
            </Link>

           <Link href="/client-dashboard/jobseeker/profile">
 
<div className="flex items-center justify-between rounded-xl px-4 py-3 text-sm text-slate-700">
              <span className="flex items-center gap-3">
                <UserRound size={19} />
                My Profile
              </span>
             
            </div>
            </Link> 
   <Link href="/client-dashboard/jobseeker/skills-projects">
            <div className="flex items-center justify-between rounded-xl px-4 py-3 text-sm text-slate-700">
              <span className="flex items-center gap-3">
                <BriefcaseBusiness size={19} />
                Skills & Projects
              </span>
         
            </div>  </Link>

                       <Link href="/client-dashboard/jobseeker/resume">
 
<div className="flex items-center justify-between rounded-xl px-4 py-3 text-sm text-slate-700">
              <span className="flex items-center gap-3">
                <UserRound size={19} />
                Resume
              </span>
             
            </div>
            </Link> 
          <Link href="/client-dashboard/jobseeker/settings">
            <div className="flex items-center justify-between rounded-xl px-4 py-3 text-sm text-slate-400">
              <span className="flex items-center gap-3">
                <Settings size={19} />
                Settings
              </span>
              
            </div>
            </Link>
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-100 p-4">
          <form action={handleLogout}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              <LogOut size={19} />
              Logout
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1">

        {/* Header */}
        <header className="flex min-h-[78px] items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 sm:px-8">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Jobseeker Dashboard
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

            <form action={handleLogout} className="lg:hidden">
              <button
                type="submit"
                aria-label="Logout"
                className="rounded-lg p-2 text-red-600 hover:bg-red-50"
              >
                <LogOut size={20} />
              </button>
            </form>
          </div>
        </header>

        <div className="mx-auto max-w-[1500px] space-y-7 p-5 sm:p-8">

          {/* Welcome Section */}
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#102c69] via-[#1749a4] to-[#3478e8] p-6 text-white sm:p-9">
            <div className="relative z-10 max-w-2xl">
              <div className="mb-4 flex items-center gap-2 text-sm text-blue-100">
                <Sparkles size={17} />
                Jobseeker Workspace
              </div>

              <h2 className="text-2xl font-bold sm:text-3xl">
                Welcome, {jobseeker.fullName}!
              </h2>

              <p className="mt-3 max-w-lg text-sm leading-6 text-blue-100">
                Manage your professional profile, showcase your skills
                and keep your career information updated.
              </p>

              <div className="mt-6 inline-flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2 text-sm">
                <GraduationCap size={17} />
                {jobseeker.qualification || "Qualification not added"}
              </div>
            </div>

            <UserRound className="absolute -right-5 -bottom-12 size-64 text-white/10" />
          </section>

          {/* Overview Cards */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Account Status</p>
                <CheckCircle2 className="text-green-600" size={22} />
              </div>

              <h3 className="mt-4 text-2xl font-bold text-slate-900">
                {jobseeker.isActive ? "Active" : "Inactive"}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Current account status
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Account Type</p>
                <UserRound className="text-blue-600" size={22} />
              </div>

              <h3 className="mt-4 text-2xl font-bold text-slate-900">
                Jobseeker
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Registered jobseeker account
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:col-span-2 xl:col-span-1">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">Registration Date</p>
                <CalendarDays className="text-purple-600" size={22} />
              </div>

              <h3 className="mt-4 text-xl font-bold text-slate-900">
                {joinedDate}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Your account creation date
              </p>
            </div>

          </section>

          {/* Personal Information */}
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="border-b border-slate-100 p-5 sm:p-6">
              <h2 className="text-lg font-bold text-slate-900">
                Personal Information
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your registered personal details
              </p>
            </div>

            <div className="grid gap-x-10 gap-y-6 p-5 sm:grid-cols-2 sm:p-6">

              <div>
                <p className="text-xs font-medium text-slate-400">
                  Full Name
                </p>
                <p className="mt-2 flex items-center gap-2 font-semibold text-slate-800">
                  <UserRound size={17} className="text-blue-600" />
                  {jobseeker.fullName}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400">
                  Email Address
                </p>
                <p className="mt-2 flex items-center gap-2 break-all font-semibold text-slate-800">
                  <Mail size={17} className="shrink-0 text-blue-600" />
                  {jobseeker.email}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400">
                  Phone Number
                </p>
                <p className="mt-2 flex items-center gap-2 font-semibold text-slate-800">
                  <Phone size={17} className="text-blue-600" />
                  {jobseeker.phone}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400">
                  Qualification
                </p>
                <p className="mt-2 flex items-center gap-2 font-semibold text-slate-800">
                  <GraduationCap size={17} className="text-blue-600" />
                  {jobseeker.qualification || "Not provided"}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-400">
                  Knowledge Level
                </p>
                <p className="mt-2 flex items-center gap-2 font-semibold text-slate-800">
                  <Award size={17} className="text-blue-600" />
                  {jobseeker.knowledgeLevel || "Not provided"}
                </p>
              </div>

            </div>
          </section>

          {/* About Me */}
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5 sm:p-6">
              <h2 className="text-lg font-bold text-slate-900">
                About Me
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your professional introduction
              </p>
            </div>

            <div className="p-5 sm:p-6">
              <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
                {jobseeker.description || "No description added yet."}
              </p>
            </div>
          </section>

          {/* Skills */}
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5 sm:p-6">
              <h2 className="text-lg font-bold text-slate-900">
                My Skills
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your professional skills
              </p>
            </div>

            <div className="p-5 sm:p-6">
              {skills.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill, index) => (
                    <span
                      key={`${skill}-${index}`}
                      className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No skills added yet.
                </p>
              )}
            </div>
          </section>

          {/* Projects */}
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5 sm:p-6">
              <h2 className="text-lg font-bold text-slate-900">
                My Projects
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your submitted projects
              </p>
            </div>

            <div className="space-y-4 p-5 sm:p-6">
              {projects.length > 0 ? (
                projects.map((project, index) => (
                  <div
                    key={index}
                    className="rounded-xl border border-slate-100 p-4"
                  >
                    <div className="flex items-center gap-2">
                      <FolderKanban size={18} className="text-blue-600" />
                      <h3 className="font-semibold text-slate-800">
                        {typeof project === "object" &&
                        project !== null &&
                        "title" in project &&
                        typeof project.title === "string"
                          ? project.title
                          : `Project ${index + 1}`}
                      </h3>
                    </div>

                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {typeof project === "object" &&
                      project !== null &&
                      "description" in project &&
                      typeof project.description === "string"
                        ? project.description
                        : "No project description available."}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">
                  No projects added yet.
                </p>
              )}
            </div>
          </section>

          {/* Resume */}
          <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5 sm:p-6">
              <h2 className="text-lg font-bold text-slate-900">
                My Resume
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your uploaded resume
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <FileText size={22} />
                </div>

                <div>
                  <p className="font-semibold text-slate-800">
                    Resume
                  </p>
                  <p className="text-xs text-slate-500">
                    {jobseeker.resume
                      ? "Resume uploaded"
                      : "No resume uploaded"}
                  </p>
                </div>
              </div>

              {jobseeker.resume ? (
                <a
                  href={jobseeker.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                  View Resume
                </a>
              ) : (
                <span className="text-sm text-slate-400">
                  Not available
                </span>
              )}
            </div>
          </section>

          {/* Footer */}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 py-5 text-xs text-slate-400">
            <p>
              © {new Date().getFullYear()} AWFI Intelligence Private Limited
            </p>
            <p>Jobseeker Portal</p>
          </footer>

        </div>
      </main>
    </div>
  );
}
