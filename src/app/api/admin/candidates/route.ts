import { NextRequest, NextResponse } from "next/server";
import { ApprovalStatus, Prisma } from "@prisma/client";
import { getToken } from "next-auth/jwt";
import { prisma } from "../../../../../lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;

// Reads the signed session cookie, then confirms the email belongs to an admin.
async function isAdmin(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: (process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET) as string,
    secureCookie:
      request.nextUrl.protocol === "https:" ||
      request.headers.get("x-forwarded-proto") === "https",
  });

  if (!token?.email) return false;

  const admin = await prisma.adminUser.findUnique({
    where: { email: token.email },
    select: { id: true },
  });

  return Boolean(admin);
}

const unauthorized = () =>
  NextResponse.json(
    { success: false, message: "Admin login required." },
    { status: 401 }
  );

export async function GET(request: NextRequest) {
  try {
    if (!(await isAdmin(request))) return unauthorized();

    const params = request.nextUrl.searchParams;
    const page = Math.max(1, Number(params.get("page")) || 1);
    const search = params.get("search")?.trim() ?? "";
    const status = params.get("status") ?? "";

    const where: Prisma.JobseekerWhereInput = {};

    if (status in ApprovalStatus) {
      where.approvalStatus = status as ApprovalStatus;
    }

    if (search) {
      where.OR = [
        { fullName: { contains: search } },
        { email: { contains: search } },
        { phone: { contains: search } },
        { qualification: { contains: search } },
      ];
    }

    const [candidates, total, groups] = await Promise.all([
      prisma.jobseeker.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          qualification: true,
          profileImage: true,
          skills: true,
          projects: true,
          references: true,
          description: true,
          resumeViewLink: true,
          approvalStatus: true,
          createdAt: true,
        },
      }),
      prisma.jobseeker.count({ where }),
      prisma.jobseeker.groupBy({
        by: ["approvalStatus"],
        _count: { _all: true },
      }),
    ]);

    const summary = { PENDING: 0, APPROVED: 0, REJECTED: 0 };
    for (const group of groups) {
      summary[group.approvalStatus] = group._count._all;
    }

    return NextResponse.json({
      success: true,
      data: candidates,
      summary,
      total,
      totalPages: Math.ceil(total / PAGE_SIZE),
    });
  } catch (error) {
    console.error("ADMIN_CANDIDATES_GET_ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load candidates." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    if (!(await isAdmin(request))) return unauthorized();

    const { id, status } = await request.json();

    if (typeof id !== "string" || !["APPROVED", "REJECTED"].includes(status)) {
      return NextResponse.json(
        { success: false, message: "Invalid request." },
        { status: 400 }
      );
    }

    await prisma.jobseeker.update({
      where: { id },
      data: { approvalStatus: status as ApprovalStatus },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("ADMIN_CANDIDATES_PATCH_ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Unable to update the candidate." },
      { status: 500 }
    );
  }
}