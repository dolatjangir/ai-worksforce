
import { auth } from "@/auth";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.redirect(
      new URL("/login", request.url)
    );
  }

  const role = session.user.role;

  let destination: string;

  switch (role) {
    case "ADMIN":
      destination = "/admin-dashboard";
      break;

    case "COMPANY":
      destination = "/company/dashboard";
      break;

    case "JOBSEEKER":
      destination = "/jobseeker/dashboard";
      break;

    default:
      destination = "/login";
  }

  return NextResponse.redirect(
    new URL(destination, request.url)
  );
}
