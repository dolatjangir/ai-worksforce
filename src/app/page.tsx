import Home from "@/components/home";
import { generateSEOMetadata } from "../../lib/seometadata";
import { getPageBlogs } from "../../lib/blogs";
import { prisma } from "../../lib/prisma";
import RelatedBlogs from "@/components/related-blogs";

export const generateMetadata = generateSEOMetadata;
export const dynamic = "force-dynamic";

export default async function Page() {
  const [blogs, jobseekers] = await Promise.all([
    getPageBlogs("home"),

    prisma.jobseeker.findMany({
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
    }),
  ]);

  const developers = jobseekers.map((jobseeker) => ({
    id: jobseeker.id,
    name: jobseeker.fullName,
    image: jobseeker.profileImage || "/default-avatar.png",
    role: jobseeker.qualification || "Candidate",
    knowledgeLevel: String(jobseeker.knowledgeLevel ?? ""),
    description: jobseeker.description || "No description available.",
    skills: Array.isArray(jobseeker.skills)
      ? jobseeker.skills.filter(
          (skill): skill is string => typeof skill === "string"
        )
      : [],
  }));

  return (
    <>
      <Home developers={developers} />
      <RelatedBlogs blogs={blogs} />
    </>
  );
}