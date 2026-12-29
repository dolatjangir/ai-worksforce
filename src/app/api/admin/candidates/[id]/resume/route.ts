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
