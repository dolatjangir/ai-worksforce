
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "../../../../../lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // 1. Check login session
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Please login first.",
        },
        { status: 401 }
      );
    }

    // 2. Check account role
    if (session.user.role !== "COMPANY") {
      return NextResponse.json(
        {
          success: false,
          message: "Access denied. Company account required.",
        },
        { status: 403 }
      );
    }

    // 3. Fetch only the logged-in company's data
    const company = await prisma.company.findUnique({
      where: {
        id: session.user.id,
      },
      select: {
        id: true,
        companyName: true,
        contactPerson: true,
        email: true,
        phone: true,
        projectTitle: true,
        projectDescription: true,
        expertSkillsRequired: true,
        isActive: true,
        createdAt: true,
      },
    });

    // 4. Check if company exists
    if (!company) {
      return NextResponse.json(
        {
          success: false,
          message: "Company profile not found.",
        },
        { status: 404 }
      );
    }

    // 5. Format skills
    const skills = (company.expertSkillsRequired || "")
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    // 6. Return dashboard data
    return NextResponse.json(
      {
        success: true,
        message: "Company dashboard data fetched successfully.",
        data: {
          id: company.id,
          companyName: company.companyName,
          contactPerson: company.contactPerson,
          email: company.email,
          phone: company.phone,
          projectTitle: company.projectTitle,
          projectDescription: company.projectDescription,
          expertSkillsRequired: company.expertSkillsRequired,
          skills,
          isActive: company.isActive,
          createdAt: company.createdAt,
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Company Dashboard API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error.",
      },
      { status: 500 }
    );
  }
}
