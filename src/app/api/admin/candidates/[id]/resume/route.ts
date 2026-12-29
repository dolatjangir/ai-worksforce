// Save as: app/api/admin/candidates/[id]/resume/route.ts
import { NextRequest, NextResponse } from "next/server";
import { Readable } from "node:stream";
import { getToken } from "next-auth/jwt";
import { prisma } from "../../../../../../../lib/prisma";
import { getGoogleDrive } from "../../../../../../../lib/google-drive";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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

const fail = (message: string, status: number) =>
  NextResponse.json({ success: false, message }, { status });

const RESUME_TYPES: Record<string, { mime: string; signature: number[] }> = {
  pdf: { mime: "application/pdf", signature: [0x25, 0x50, 0x44, 0x46, 0x2d] },
  doc: { mime: "application/msword", signature: [0xd0, 0xcf, 0x11, 0xe0] },
  docx: {
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    signature: [0x50, 0x4b],
  },
};

// Replaces a candidate's resume.
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  let newFileId: string | null = null;

  try {
    if (!(await isAdmin(request))) return fail("Admin login required.", 401);

    const { id } = await params;
    const candidate = await prisma.jobseeker.findUnique({
      where: { id },
      select: { resumeDriveId: true },
    });
    if (!candidate) return fail("Candidate not found.", 404);

    const resume = (await request.formData()).get("resume");
    if (!(resume instanceof File) || resume.size === 0) return fail("Choose a resume file.", 400);
    if (resume.size > 5 * 1024 * 1024) return fail("Resume must be 5MB or smaller.", 400);

    const type = RESUME_TYPES[resume.name.split(".").pop()?.toLowerCase() ?? ""];
    const bytes = Buffer.from(await resume.arrayBuffer());
    if (!type || !type.signature.every((byte, index) => bytes[index] === byte)) {
      return fail("Upload a valid PDF, DOC or DOCX file.", 400);
    }

    const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;
    if (!folderId) throw new Error("GOOGLE_DRIVE_FOLDER_ID is not configured.");

    const name = resume.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-180);
    const drive = getGoogleDrive();
    const { data: file } = await drive.files.create({
      supportsAllDrives: true,
      requestBody: {
        name: `${new Date().getFullYear()}-${crypto.randomUUID()}-${name}`,
        parents: [folderId],
      },
      media: { mimeType: type.mime, body: Readable.from(bytes) },
      fields: "id,webViewLink",
    });
    if (!file.id) throw new Error("Google Drive resume upload failed.");
    newFileId = file.id;

    const viewLink = file.webViewLink ?? `https://drive.google.com/file/d/${file.id}/view`;
    await prisma.jobseeker.update({
      where: { id },
      data: {
        resume: viewLink,
        resumeViewLink: viewLink,
        resumeDriveId: file.id,
        resumeName: name,
        resumeMimeType: type.mime,
        resumeSize: resume.size,
      },
    });
    newFileId = null;

    // The old file goes to the Drive trash, so it can still be recovered.
    if (candidate.resumeDriveId) {
      await drive.files
        .update({
          fileId: candidate.resumeDriveId,
          supportsAllDrives: true,
          requestBody: { trashed: true },
        })
        .catch((error) => console.error("OLD_RESUME_TRASH_ERROR:", error));
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("ADMIN_CANDIDATE_RESUME_UPLOAD_ERROR:", error);
    if (newFileId) {
      await getGoogleDrive()
        .files.delete({ fileId: newFileId, supportsAllDrives: true })
        .catch((cleanup) => console.error("GOOGLE_DRIVE_CLEANUP_ERROR:", cleanup));
    }
    return fail("Unable to upload the resume.", 500);
  }
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!(await isAdmin(request))) return fail("Admin login required.", 401);

    const { id } = await params;
    const candidate = await prisma.jobseeker.findUnique({
      where: { id },
      select: { resumeDriveId: true, resumeViewLink: true },
    });
    // Older records may only have the view link.
    const fileId =
      candidate?.resumeDriveId ||
      candidate?.resumeViewLink?.match(/(?:\/d\/|[?&]id=)([\w-]+)/)?.[1];
    if (!fileId) return fail("Resume not found.", 404);

    const drive = getGoogleDrive();
    const { data: file } = await drive.files.get({
      fileId,
      fields: "name,mimeType",
      supportsAllDrives: true,
    });

    const download = request.nextUrl.searchParams.get("download") === "true";
    const type = file.mimeType || "application/octet-stream";
    if (!download && type !== "application/pdf") {
      return fail("Preview works for PDF files only. Use Download.", 415);
    }

    const content = await drive.files.get(
      { fileId, alt: "media", supportsAllDrives: true },
      { responseType: "stream" },
    );

    return new NextResponse(Readable.toWeb(content.data as Readable) as ReadableStream, {
      headers: {
        "Content-Type": type,
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(file.name || "resume")}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("ADMIN_CANDIDATE_RESUME_ERROR:", error);
    return fail("Unable to load the resume.", 500);
  }
}
