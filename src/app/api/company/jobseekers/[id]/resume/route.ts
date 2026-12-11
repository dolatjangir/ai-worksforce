
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "../../../../../../../lib/prisma";
import { getGoogleDrive } from "../../../../../../../lib/google-drive";
import { Readable } from "node:stream";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    // 1. Authenticate the logged-in user
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "COMPANY") {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized access.",
        },
        { status: 401 }
      );
    }

    // 2. Verify company account is active
    const company = await prisma.company.findUnique({
      where: {
        id: session.user.id,
      },
      select: {
        id: true,
        isActive: true,
      },
    });

    if (!company || !company.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: "Company account not found or inactive.",
        },
        { status: 403 }
      );
    }

    // 3. Get requested jobseeker ID
    const { id: jobseekerId } = await params;

    if (!jobseekerId) {
      return NextResponse.json(
        {
          success: false,
          message: "Jobseeker ID is required.",
        },
        { status: 400 }
      );
    }

    // 4. Fetch only active jobseeker resume details
    const jobseeker = await prisma.jobseeker.findFirst({
      where: {
        id: jobseekerId,
        isActive: true,
      },
      select: {
        resumeDriveId: true,
        resumeName: true,
        resumeMimeType: true,
      },
    });

    if (
      !jobseeker ||
      !jobseeker.resumeDriveId ||
      !jobseeker.resumeName
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Jobseeker resume not found.",
        },
        { status: 404 }
      );
    }

    // 5. Validate stored MIME type
    const mimeType = jobseeker.resumeMimeType;

    if (!mimeType || !ALLOWED_MIME_TYPES.includes(mimeType)) {
      return NextResponse.json(
        {
          success: false,
          message: "Unsupported resume file type.",
        },
        { status: 415 }
      );
    }

    // 6. Determine preview or download
    const download =
      request.nextUrl.searchParams.get("download") === "true";

    const isPdf = mimeType === "application/pdf";

    const disposition =
      isPdf && !download ? "inline" : "attachment";

    // 7. Sanitize filename
    const safeFileName = jobseeker.resumeName
      .replace(/[\r\n"]/g, "_")
      .replace(/[^\x20-\x7E]/g, "_");

    const encodedFileName = encodeURIComponent(
      jobseeker.resumeName.replace(/[\r\n]/g, "_")
    );

    // 8. Retrieve resume from Google Drive
    const drive = await getGoogleDrive();

    const driveResponse = await drive.files.get(
      {
        fileId: jobseeker.resumeDriveId,
        alt: "media",
        supportsAllDrives: true,
      },
      {
        responseType: "stream",
      }
    );

    const fileStream = driveResponse.data as Readable;

    // 9. Log stream errors
    fileStream.on("error", (error) => {
      console.error(
        "Company jobseeker resume stream error:",
        error
      );
    });

    // 10. Prepare response headers
    const headers = new Headers({
      "Content-Type": mimeType,
      "Content-Disposition":
        `${disposition}; filename="${safeFileName}"; filename*=UTF-8''${encodedFileName}`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    });

    // 11. Return resume stream
    return new NextResponse(
      Readable.toWeb(fileStream) as ReadableStream,
      {
        status: 200,
        headers,
      }
    );
  } catch (error) {
    console.error(
      "Company jobseeker resume API error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Unable to access resume. Please try again.",
      },
      { status: 500 }
    );
  }
}
