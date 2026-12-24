import { NextRequest, NextResponse } from "next/server";
import { Readable } from "node:stream";
import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { prisma } from "../../../../../lib/prisma";
import { getGoogleDrive } from "../../../../../lib/google-drive";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_EXTENSIONS = new Set(["pdf", "doc", "docx"]);

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const MIME_BY_EXTENSION: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

// -----------------------------------------
// VALIDATION SCHEMA
// -----------------------------------------

const jobseekerSchema = z.object({
  // Required fields
  fullName: z.string().trim().min(2).max(160),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(7).max(30),
  password: z.string().min(8).max(72),

  // Optional fields
  qualification: z.string().trim().max(200).nullable().default(null),
  knowledgeLevel: z.string().trim().max(100).default(""),
  skills: z.array(z.string().trim().min(1)).default([]),
  projects: z.array(z.unknown()).default([]),
  references: z
    .array(
      z.object({
        name: z.string().trim().min(2).max(160),
        phone: z.string().trim().min(7).max(30),
      })
    )
    .max(10)
    .default([]),
  description: z.string().trim().max(5000).default(""),
  profileImage: z.string().url().nullable().default(null),
});

// -----------------------------------------
// HELPER FUNCTIONS
// -----------------------------------------

function textValue(
  value: FormDataEntryValue | null,
  maxLength: number
): string {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().replace(/\u0000/g, "").slice(0, maxLength);
}

function getExtension(filename: string): string {
  const parts = filename.toLowerCase().split(".");
  return parts.length > 1 ? parts[parts.length - 1] : "";
}

function sanitizeFilename(filename: string): string {
  return filename
    .normalize("NFKC")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 180);
}

function hasValidFileSignature(
  bytes: Uint8Array,
  extension: string
): boolean {
  // PDF signature
  if (extension === "pdf") {
    return (
      bytes.length >= 5 &&
      bytes[0] === 0x25 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x44 &&
      bytes[3] === 0x46 &&
      bytes[4] === 0x2d
    );
  }

  // DOC signature
  if (extension === "doc") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0xd0 &&
      bytes[1] === 0xcf &&
      bytes[2] === 0x11 &&
      bytes[3] === 0xe0 &&
      bytes[4] === 0xa1 &&
      bytes[5] === 0xb1 &&
      bytes[6] === 0x1a &&
      bytes[7] === 0xe1
    );
  }

  // DOCX ZIP signature
  if (extension === "docx") {
    return (
      bytes.length >= 4 &&
      bytes[0] === 0x50 &&
      bytes[1] === 0x4b &&
      (
        (bytes[2] === 0x03 && bytes[3] === 0x04) ||
        (bytes[2] === 0x05 && bytes[3] === 0x06) ||
        (bytes[2] === 0x07 && bytes[3] === 0x08)
      )
    );
  }

  return false;
}

function parseJsonArray(
  value: FormDataEntryValue | null
): unknown[] | null {
  if (value === null || value === "") {
    return [];
  }

  if (typeof value !== "string") {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

// -----------------------------------------
// POST: JOBSEEKER REGISTRATION
// -----------------------------------------

export async function POST(request: NextRequest) {
  let uploadedFileId: string | null = null;

  try {
    const formData = await request.formData();

    // -----------------------------------------
    // 1. EXTRACT FORM DATA
    // -----------------------------------------

    const skills = parseJsonArray(formData.get("skills"));
    const projects = parseJsonArray(formData.get("projects"));
    const references = parseJsonArray(formData.get("references"));

    if (!skills || !projects || !references) {
      return NextResponse.json(
        {
          success: false,
          message: "Skills, projects or references data is invalid.",
        },
        { status: 400 }
      );
    }

    const body = {
      // Required fields
      fullName: textValue(formData.get("fullName"), 160),
      email: textValue(formData.get("email"), 254).toLowerCase(),
      phone: textValue(formData.get("phone"), 30),

      // Optional fields
      qualification: textValue(formData.get("qualification"), 200) || null,
      knowledgeLevel: textValue(formData.get("knowledgeLevel"), 100),
      skills,
      projects,
      references,
      description: textValue(formData.get("description"), 5000),

      // Password must not be trimmed
      password: formData.get("password"),

      // Optional profile image
      profileImage:
        textValue(formData.get("profileImage"), 500) || null,
    };

    // -----------------------------------------
    // 2. VALIDATE REGISTRATION DATA
    // -----------------------------------------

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
      skills: validatedSkills,
      projects: validatedProjects,
      references: validatedReferences,
      description,
      password,
      profileImage,
    } = validation.data;

    // -----------------------------------------
    // 3. OPTIONAL PROFILE IMAGE VALIDATION
    // -----------------------------------------

    if (profileImage) {
      let imageUrl: URL;

      try {
        imageUrl = new URL(profileImage);
      } catch {
        return NextResponse.json(
          {
            success: false,
            message: "Please provide a valid Cloudinary profile image.",
          },
          { status: 400 }
        );
      }

      if (
        imageUrl.protocol !== "https:" ||
        imageUrl.hostname !== "res.cloudinary.com"
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Please provide a valid Cloudinary profile image.",
          },
          { status: 400 }
        );
      }
    }

    // -----------------------------------------
    // 4. OPTIONAL RESUME VALIDATION
    // -----------------------------------------

    const resumeEntry = formData.get("resume");

    let resume: File | null = null;
    let resumeBytes: Uint8Array | null = null;
    let resumeMimeType: string | null = null;
    let resumeName: string | null = null;
    let resumeSize: number | null = null;
    let resumeViewLink: string | null = null;

    // An empty file input is treated as no resume.
    if (resumeEntry instanceof File && resumeEntry.size > 0) {
      resume = resumeEntry;
    } else if (resumeEntry !== null && typeof resumeEntry === "string" && resumeEntry !== "") {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid resume file.",
        },
        { status: 400 }
      );
    }

    if (resume) {
      if (resume.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          {
            success: false,
            message: "Resume must be 5MB or smaller.",
          },
          { status: 400 }
        );
      }

      const extension = getExtension(resume.name);

      if (!ALLOWED_EXTENSIONS.has(extension)) {
        return NextResponse.json(
          {
            success: false,
            message: "Only PDF, DOC and DOCX files are allowed.",
          },
          { status: 400 }
        );
      }

      if (resume.type && !ALLOWED_MIME_TYPES.has(resume.type)) {
        return NextResponse.json(
          {
            success: false,
            message: "The uploaded resume file type is not supported.",
          },
          { status: 400 }
        );
      }

      resumeMimeType = MIME_BY_EXTENSION[extension];

      resumeBytes = new Uint8Array(
        await resume.arrayBuffer()
      );

      if (!hasValidFileSignature(resumeBytes, extension)) {
        return NextResponse.json(
          {
            success: false,
            message: "The uploaded file is not a valid document.",
          },
          { status: 400 }
        );
      }

      resumeName = sanitizeFilename(resume.name);
      resumeSize = resume.size;
    }

    // -----------------------------------------
    // 5. CHECK DUPLICATE EMAIL
    // -----------------------------------------

    const [
      existingJobseeker,
      existingCompany,
      existingAdmin,
    ] = await Promise.all([
      prisma.jobseeker.findUnique({
        where: { email },
        select: { id: true },
      }),

      prisma.company.findUnique({
        where: { email },
        select: { id: true },
      }),

      prisma.adminUser.findUnique({
        where: { email },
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

    // -----------------------------------------
    // 6. OPTIONAL GOOGLE DRIVE RESUME UPLOAD
    // -----------------------------------------

    if (resume && resumeBytes && resumeMimeType && resumeName) {
      const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;

      if (!folderId) {
        throw new Error("GOOGLE_DRIVE_FOLDER_ID is not configured.");
      }

      const drive = getGoogleDrive();

      const driveFilename =
        `${new Date().getFullYear()}-${crypto.randomUUID()}-${resumeName}`;

      const fileBuffer = Buffer.from(resumeBytes);

      const driveResponse = await drive.files.create({
        supportsAllDrives: true,

        requestBody: {
          name: driveFilename,
          parents: [folderId],
          description:
            `AI WorksForce Jobseeker Resume | Name: ${fullName} | Email: ${email}`,
        },

        media: {
          mimeType: resumeMimeType,
          body: Readable.from(fileBuffer),
        },

        fields: "id,name,mimeType,size,webViewLink",
      });

      const driveFile = driveResponse.data;

      if (!driveFile.id) {
        throw new Error("Google Drive resume upload failed.");
      }

      uploadedFileId = driveFile.id;

      resumeViewLink =
        driveFile.webViewLink ??
        `https://drive.google.com/file/d/${driveFile.id}/view`;
    }

    // -----------------------------------------
    // 7. HASH PASSWORD
    // -----------------------------------------

    const passwordHash = await bcrypt.hash(password, 12);

    // -----------------------------------------
    // 8. SAVE JOBSEEKER IN MYSQL
    // -----------------------------------------

    const jobseeker = await prisma.jobseeker.create({
      data: {
        // Required fields
        fullName,
        email,
        phone,
        passwordHash,

        // Optional fields
        qualification,
        knowledgeLevel,
        skills: validatedSkills as Prisma.InputJsonValue,
        projects: validatedProjects as Prisma.InputJsonValue,
        references: validatedReferences as Prisma.InputJsonValue,
        description,

        // Optional profile image
        profileImage,

        isActive: true,

        // Optional resume information
        resume: resumeViewLink,
        resumeDriveId: uploadedFileId,
        resumeName,
        resumeMimeType,
        resumeSize,
        resumeViewLink,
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
        references: true,
        description: true,
        profileImage: true,

        resume: true,
        resumeDriveId: true,
        resumeName: true,
        resumeMimeType: true,
        resumeSize: true,
        resumeViewLink: true,

        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // -----------------------------------------
    // 9. SUCCESS RESPONSE
    // -----------------------------------------

    return NextResponse.json(
      {
        success: true,
        message: "Jobseeker registered successfully.",
        role: "JOBSEEKER",
        jobseekerData: jobseeker,
      },
      {
        status: 201,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );

  } catch (error) {
    console.error("JOBSEEKER_REGISTRATION_ERROR:", error);

    // -----------------------------------------
    // 10. CLEANUP GOOGLE DRIVE FILE ON FAILURE
    // -----------------------------------------

    if (uploadedFileId) {
      try {
        const drive = getGoogleDrive();

        await drive.files.delete({
          fileId: uploadedFileId,
          supportsAllDrives: true,
        });
      } catch (cleanupError) {
        console.error(
          "GOOGLE_DRIVE_CLEANUP_ERROR:",
          cleanupError
        );
      }
    }

    // Handle duplicate email race condition.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This email is already registered.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong during jobseeker registration.",
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }
}