import { prisma } from "./prisma";

export function getPublicCandidates(limit?: number) {
  return prisma.jobseeker.findMany({
    where: { approvalStatus: "APPROVED", isActive: true },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      fullName: true,
      qualification: true,
      skills: true,
      description: true,
      profileImage: true,
    },
  });
}