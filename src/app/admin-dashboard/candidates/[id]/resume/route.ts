// Save as: app/api/admin/candidates/[id]/resume/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { google } from "googleapis";
import { prisma } from "../../../../../../../lib/prisma";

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

// CHECK THIS: use the same Drive login as your resume upload code.
// If you already have a Drive helper, use it here instead.
function getDrive() {
  const auth = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
  );
  auth.setCredentials({ refresh_token: process.env.GOOGLE_REFRESH_TOKEN });
  return google.drive({ version: "v3", auth });
}

const fail = (message: string, status: number) =>
  NextResponse.json({ success: false, message }, { status });

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    if (!(await isAdmin(request))) return fail("Admin login required.", 401);

    const { id } = await params;
    const candidate = await prisma.jobseeker.findUnique({
      where: { id },
      select: { resumeViewLink: true },
    });
    const fileId = candidate?.resumeViewLink?.match(/(?:\/d\/|[?&]id=)([\w-]+)/)?.[1];
    if (!fileId) return fail("Resume not found.", 404);

    const drive = getDrive();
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
      { responseType: "arraybuffer" },
    );

    return new NextResponse(content.data as ArrayBuffer, {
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
