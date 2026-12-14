
import CareersPage from "./clientCareers";
import RelatedBlogs from "@/components/related-blogs";
import { generateSEOMetadata } from "../../../../lib/seometadata";
import { getPageBlogs } from "../../../../lib/blogs";
import {prisma} from "../../../../lib/prisma";

export const generateMetadata = generateSEOMetadata;

export default async function Page() {
  const [blogs, jobs] = await Promise.all([
    getPageBlogs("careers"),
    prisma.job.findMany({
      where: {
        status: "PUBLISHED",
      },
      select: {
        id: true,
        title: true,
        slug: true,
        department: true,
        location: true,
        type: true,
        workMode: true,
        experience: true,
        salary: true,
        description: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
  ]);

  return (
    <>
      <CareersPage jobs={jobs} />
      <RelatedBlogs blogs={blogs} />
    </>
  );
}
