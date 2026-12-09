
import { auth } from "@/auth";
import { prisma } from "../../../../../lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import ProfileForm from "./ProfileForm";

export default async function JobseekerProfilePage() {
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
      email: true,
      phone: true,
      qualification: true,
      knowledgeLevel: true,
      description: true,
      createdAt: true,
    },
  });

  if (!jobseeker) {
    redirect("/login");
  }

  const profile = {
    fullName: jobseeker.fullName ?? "",
    email: jobseeker.email ?? "",
    phone: jobseeker.phone ?? "",
    qualification: jobseeker.qualification ?? "",
    knowledgeLevel: jobseeker.knowledgeLevel ?? "",
    description: jobseeker.description ?? "",
  };

  const initials = profile.fullName
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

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
          <span className="font-semibold text-gray-900">My Profile</span>
        </div>

        {/* Heading */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
            My Profile
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Manage your personal information and professional details.
          </p>
        </div>

        {/* Profile Summary */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-blue-700">
              {initials || "JS"}
            </div>

            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {profile.fullName}
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {profile.email}
              </p>
              <span className="mt-2 inline-flex rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                Jobseeker Account
              </span>
            </div>
          </div>
        </div>

        {/* Edit Profile */}
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 px-6 py-5">
            <h2 className="text-lg font-bold text-gray-900">
              Personal Information
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Update your details below.
            </p>
          </div>

          <div className="p-6">
            <ProfileForm profile={profile} />
          </div>
        </div>

        {/* Account Information */}
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">
            Account Information
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-gray-400">Account Type</p>
              <p className="mt-1 text-sm font-semibold text-gray-800">
                Jobseeker
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-400">Registration Date</p>
              <p className="mt-1 text-sm font-semibold text-gray-800">
                {new Date(jobseeker.createdAt).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
