import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const jobseekers = await prisma.jobseeker.findMany({
      where: {
        isActive: true,
        role: "JOBSEEKER",
        approvalStatus: "APPROVED",
      },
      select: {
        id: true,
        fullName: true,
        profileImage: true,
        qualification: true,
        knowledgeLevel: true,
        skills: true,
        description: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const developers = jobseekers.map((jobseeker) => ({
      id: jobseeker.id,
      name: jobseeker.fullName,
      image: jobseeker.profileImage,
      qualification: jobseeker.qualification,
      knowledgeLevel: jobseeker.knowledgeLevel,

      skills: Array.isArray(jobseeker.skills)
        ? jobseeker.skills.filter(
            (skill): skill is string =>
              typeof skill === "string"
          )
        : [],

      description: jobseeker.description || "",
      joinedAt: jobseeker.createdAt,
    }));

    return NextResponse.json({
      success: true,
      data: developers,
      total: developers.length,
    });

  } catch (error) {
    console.error("DEVELOPERS API ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch jobseekers",
        error:
          process.env.NODE_ENV === "development"
            ? error instanceof Error
              ? error.message
              : String(error)
            : undefined,
      },
      { status: 500 }
    );
  }
}