
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AuthRedirectPage() {
  const session = await auth();

  // User is not logged in
  if (!session?.user) {
    redirect("/login");
  }

  // Identify the authenticated user's role
  switch (session.user.role) {
    case "ADMIN":
      redirect("/admin-dashboard");

    case "COMPANY":
      redirect("/client-dashboard/company");

    case "JOBSEEKER":
      redirect("/client-dashboard/jobseeker");

    default:
      redirect("/login");
  }
}
