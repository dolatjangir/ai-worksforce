
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "../../../../../lib/prisma";
import { getGoogleDrive } from "../../../../../lib/google-drive";
import { Readable } from "node:stream";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

function validateFileSignature(
  buffer: Buffer,
  extension: string
): boolean {
  if (extension === "pdf") {
    return buffer.subarray(0, 5).toString() === "%PDF-";
  }

  if (extension === "doc") {
    const signature = Buffer.from([
      0xd0, 0xcf, 0x11, 0xe0,
      0xa1, 0xb1, 0x1a, 0xe1,
    ]);

    return buffer.subarray(0, 8).equals(signature);
  }

  if (extension === "docx") {
    return (
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      buffer[2] === 0x03 &&
      buffer[3] === 0x04
    );
  }

  return false;
}


export async function GET(request: NextRequest) {
  try {
    // 1. Authenticate the logged-in user
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "JOBSEEKER") {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    // 2. Fetch only the logged-in jobseeker's resume
    const jobseeker = await prisma.jobseeker.findUnique({
      where: { id: session.user.id },
      select: {
        resumeDriveId: true,
        resumeName: true,
        resumeMimeType: true,
      },
    });

    if (
      !jobseeker?.resumeDriveId ||
      !jobseeker.resumeName ||
      !jobseeker.resumeMimeType
    ) {
      return NextResponse.json(
        { success: false, message: "Resume not found." },
        { status: 404 }
      );
    }

    // 3. Determine preview or download
    const download =
      request.nextUrl.searchParams.get("download") === "true";

    const mimeType = jobseeker.resumeMimeType;
    const isPdf = mimeType === "application/pdf";

    const disposition =
      isPdf && !download ? "inline" : "attachment";

    // 4. Sanitize filename
    const safeFileName = jobseeker.resumeName
      .replace(/[\r\n"]/g, "_")
      .replace(/[^\x20-\x7E]/g, "_");

    const encodedFileName = encodeURIComponent(
      jobseeker.resumeName.replace(/[\r\n]/g, "_")
    );

    // 5. Get file from Google Drive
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

    // 6. Log streaming errors
    fileStream.on("error", (error) => {
      console.error("Google Drive resume stream error:", error);
    });

    // 7. Prepare secure response headers
    const headers = new Headers({
      "Content-Type": mimeType,
      "Content-Disposition":
        `${disposition}; filename="${safeFileName}"; filename*=UTF-8''${encodedFileName}`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    });

    // 8. Stream the resume to the browser
    return new NextResponse(
      Readable.toWeb(fileStream) as ReadableStream,
      {
        status: 200,
        headers,
      }
    );
  } catch (error) {
    console.error("Resume view/download error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to access resume. Please try again.",
      },
      { status: 500 }
    );
  }
}



export async function POST(request: NextRequest) {
  let uploadedDriveFileId: string | undefined;

  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "JOBSEEKER") {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("resume");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { success: false, message: "Please select a resume file." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, message: "Maximum resume size is 5 MB." },
        { status: 400 }
      );
    }

    const originalName = file.name.trim();
    const extension = originalName.split(".").pop()?.toLowerCase() || "";

    if (!Object.prototype.hasOwnProperty.call(ALLOWED_TYPES, extension)) {
      return NextResponse.json(
        { success: false, message: "Only PDF, DOC, and DOCX files are allowed." },
        { status: 400 }
      );
    }

    const expectedMimeType = ALLOWED_TYPES[extension];

    if (file.type && file.type !== expectedMimeType) {
      return NextResponse.json(
        { success: false, message: "The file type does not match its extension." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    if (!validateFileSignature(buffer, extension)) {
      return NextResponse.json(
        { success: false, message: "The selected file is not a valid resume document." },
        { status: 400 }
      );
    }

    const jobseeker = await prisma.jobseeker.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        resumeDriveId: true,
      },
    });

    if (!jobseeker) {
      return NextResponse.json(
        { success: false, message: "Jobseeker account not found." },
        { status: 404 }
      );
    }

    const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID;

    if (!folderId) {
      throw new Error("GOOGLE_DRIVE_FOLDER_ID is not configured.");
    }

    const safeName = originalName.replace(/[^\w.-]/g, "_");

    const drive = await getGoogleDrive();

    const uploadResult = await drive.files.create({
      supportsAllDrives: true,
      requestBody: {
        name: `${jobseeker.id}_${Date.now()}_${safeName}`,
        parents: [folderId],
      },
      media: {
        mimeType: expectedMimeType,
        body: Readable.from(buffer),
      },
      fields: "id,name,mimeType,size,webViewLink",
    });

    uploadedDriveFileId = uploadResult.data.id || undefined;

    if (!uploadedDriveFileId) {
      throw new Error("Google Drive did not return a file ID.");
    }

    const viewLink =
      uploadResult.data.webViewLink ||
      `https://drive.google.com/file/d/${uploadedDriveFileId}/view`;

    // Save the new resume details first.
    await prisma.jobseeker.update({
      where: { id: jobseeker.id },
      data: {
        resume: viewLink,
        resumeDriveId: uploadedDriveFileId,
        resumeName: originalName,
        resumeMimeType: expectedMimeType,
        resumeSize: file.size,
        resumeViewLink: viewLink,
      },
    });

    // Delete the previous Drive file only after the DB update succeeds.
    if (
      jobseeker.resumeDriveId &&
      jobseeker.resumeDriveId !== uploadedDriveFileId
    ) {
      try {
        await drive.files.delete({
          fileId: jobseeker.resumeDriveId,
          supportsAllDrives: true,
        });
      } catch (deleteError) {
        console.error("Old resume cleanup failed:", deleteError);
      }
    }

    return NextResponse.json({
      success: true,
      message: "Resume uploaded successfully.",
      resume: {
        name: originalName,
        mimeType: expectedMimeType,
        size: file.size,
        viewLink,
      },
    });
  } catch (error) {
    console.error("Resume upload error:", error);

    // Remove the newly uploaded file if saving the database record failed.
    if (uploadedDriveFileId) {
      try {
        const drive = await getGoogleDrive();

        await drive.files.delete({
          fileId: uploadedDriveFileId,
          supportsAllDrives: true,
        });
      } catch (cleanupError) {
        console.error("New resume cleanup failed:", cleanupError);
      }
    }

    return NextResponse.json(
      {
        success: false,
        message: "Resume upload failed. Please try again.",
      },
      { status: 500 }
    );
  }
}
