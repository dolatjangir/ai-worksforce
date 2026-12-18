import { Suspense } from "react";
import { notFound } from "next/navigation";

import ApplyNow from "./clientapply";
import RelatedBlogs from "@/components/related-blogs";
import { generateSEOMetadata } from "../../../../../lib/seometadata";
import { getPageBlogs } from "../../../../../lib/blogs";
import { prisma } from "../../../../../lib/prisma";

export async function generateMetadata() {
  const seoMetadata = await generateSEOMetadata();

  return {
    ...seoMetadata,
    robots: {
      index: false,
      follow: true,
    },
  };
}

type PageProps = {
  searchParams: Promise<{
    job?: string;
  }>;
};

export default async function Page({ searchParams }: PageProps) {
  const [blogs, params, jobs] = await Promise.all([
    getPageBlogs("apply-now"),
    searchParams,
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
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
  ]);

  const slug = params.job;

  if (!slug) {
    notFound();
  }

  const selectedJob = jobs.find((item) => item.slug === slug);

  if (!selectedJob) {
    notFound();
  }

  return (
    <>
      <Suspense fallback={<div>Loading...</div>}>
        <ApplyNow job={selectedJob} jobs={jobs} />
      </Suspense>

      <RelatedBlogs blogs={blogs} />
    </>
  );
}
