import { prisma } from "../../../lib/prisma";
import ExpertDevelopersClient from "./ExpertDevelopersClient";

export const dynamic = "force-dynamic";

export default async function ExpertDevelopers() {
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
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 5,
  });

  const developers = jobseekers.map((jobseeker) => ({
    id: jobseeker.id,
    name: jobseeker.fullName,
    image: jobseeker.profileImage || "/default-avatar.png",
    role: jobseeker.qualification || "Candidate",
    knowledgeLevel: jobseeker.knowledgeLevel,
    description: jobseeker.description || "No description available.",
    skills: Array.isArray(jobseeker.skills)
      ? jobseeker.skills.filter(
          (skill): skill is string => typeof skill === "string"
        )
      : [],
  }));

  return <ExpertDevelopersClient developers={developers} />;
}