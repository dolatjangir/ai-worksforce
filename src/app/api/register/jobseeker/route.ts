
import { NextRequest, NextResponse } from "next/server";

import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../../../../../lib/prisma";

export const runtime = "nodejs";

// Jobseeker registration validation
const jobseekerSchema = z.object({
  fullName: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(7).max(30),

  qualification: z.string().trim().min(2).max(200),
  knowledgeLevel: z.string().trim().min(2).max(100),

  skills: z.array(z.string().trim().min(1)).default([]),
  projects: z.array(z.unknown()).default([]),

  description: z.string().trim().optional().default(""),

  password: z.string().min(8).max(72),

  // Optional file URLs, populated after upload
  profileImage: z.string().url().optional().nullable(),
  resume: z.string().url().optional().nullable(),
});

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";

    let body: Record<string, unknown>;

    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();

      body = Object.fromEntries(
        Array.from(formData.entries()).map(([key, value]) => {
          if (key === "skills" || key === "projects") {
            try {
              return [
                key,
                typeof value === "string" ? JSON.parse(value) : [],
              ];
            } catch {
              return [key, []];
            }
          }

          return [
            key,
            typeof value === "string" ? value : "",
          ];
        })
      );
    } else {
      body = await req.json();
    }

    // Validate registration details
    const validation = jobseekerSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide valid jobseeker registration details.",
          errors: validation.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 }
      );
    }

    const {
      fullName,
      email,
      phone,
      qualification,
      knowledgeLevel,
      skills,
      projects,
      description,
      password,
      profileImage,
      resume,
    } = validation.data;

    const normalizedEmail = email.toLowerCase();

    // Check email across all three account models
    const [existingJobseeker, existingCompany, existingAdmin] =
      await Promise.all([
        prisma.jobseeker.findUnique({
          where: { email: normalizedEmail },
          select: { id: true },
        }),
        prisma.company.findUnique({
          where: { email: normalizedEmail },
          select: { id: true },
        }),
        prisma.adminUser.findUnique({
          where: { email: normalizedEmail },
          select: { id: true },
        }),
      ]);

    if (existingJobseeker || existingCompany || existingAdmin) {
      return NextResponse.json(
        {
          success: false,
          message: "This email is already registered.",
        },
        { status: 409 }
      );
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create Jobseeker account
    const jobseeker = await prisma.jobseeker.create({
      data: {
        fullName,
        email: normalizedEmail,
        phone,
        qualification,
        knowledgeLevel,
        skills,
        projects,
        description,
        passwordHash,
        profileImage,
        resume,
      },
      select: {
        id: true,
        role: true,
        fullName: true,
        email: true,
        phone: true,
        qualification: true,
        knowledgeLevel: true,
        skills: true,
        projects: true,
        description: true,
        profileImage: true,
        resume: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Jobseeker registered successfully.",
        role: "JOBSEEKER",
        jobseekerData: jobseeker,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("JOBSEEKER REGISTRATION ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong during jobseeker registration.",
      },
      { status: 500 }
    );
  }
}
