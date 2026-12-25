import { NextRequest, NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

export const runtime = "nodejs";

// Company registration validation
const companySchema = z.object({
  companyName: z.string().trim().min(2).max(160),
  contactPerson: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(7).max(30),
  projectTitle: z.string().trim().min(2).max(200),
  // Optional: saved as an empty string when left blank
  projectDescription: z.string().trim().default(""),
  expertSkillsRequired: z.string().trim().default(""),
  password: z.string().min(8).max(72),
});

export async function POST(req: NextRequest) {
  try {
    // Accept JSON and FormData requests
    const contentType = req.headers.get("content-type") || "";

    let body: Record<string, unknown>;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();

      body = Object.fromEntries(
        Array.from(formData.entries()).map(([key, value]) => [
          key,
          typeof value === "string" ? value : "",
        ])
      );
    } else {
      body = await req.json();
    }

    // Validate input
    const validation = companySchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide valid company registration details.",
          errors: validation.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 }
      );
    }

    const {
      companyName,
      contactPerson,
      email,
      phone,
      projectTitle,
      projectDescription,
      expertSkillsRequired,
      password,
    } = validation.data;

    const normalizedEmail = email.toLowerCase();

    // Check whether this email is already registered
    // in any of the three account models
    const [existingCompany, existingJobseeker, existingAdmin] =
      await Promise.all([
        prisma.company.findUnique({
          where: { email: normalizedEmail },
          select: { id: true },
        }),
        prisma.jobseeker.findUnique({
          where: { email: normalizedEmail },
          select: { id: true },
        }),
        prisma.adminUser.findUnique({
          where: { email: normalizedEmail },
          select: { id: true },
        }),
      ]);

    if (existingCompany || existingJobseeker || existingAdmin) {
      return NextResponse.json(
        {
          success: false,
          message: "This email is already registered.",
        },
        { status: 409 }
      );
    }

    // Hash password before saving
    const passwordHash = await bcrypt.hash(password, 12);

    // Create company account
    const company = await prisma.company.create({
      data: {
        companyName,
        contactPerson,
        email: normalizedEmail,
        phone,
        isActive: true,
        projectTitle,
        projectDescription,
        expertSkillsRequired,
        passwordHash,
      },
      select: {
        id: true,
        role: true,
        companyName: true,
        contactPerson: true,
        email: true,
        phone: true,
        projectTitle: true,
        projectDescription: true,
        expertSkillsRequired: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Company registered successfully.",
        role: "COMPANY",
        companyData: company,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("COMPANY REGISTRATION ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong during company registration.",
      },
      { status: 500 }
    );
  }
}