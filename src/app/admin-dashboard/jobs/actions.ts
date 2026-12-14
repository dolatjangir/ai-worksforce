
"use server";

import { auth } from "@/auth";
import  { prisma }  from "../../../../lib/prisma";
import { JobStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function verifyAdmin() {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized access");
  }
}

function getString(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getJobData(formData: FormData) {
  const title = getString(formData, "title");
  const slug = createSlug(getString(formData, "slug") || title);

  const department = getString(formData, "department");
  const location = getString(formData, "location");
  const type = getString(formData, "type");
  const description = getString(formData, "description");

  if (!title || !slug || !department || !location || !type || !description) {
    throw new Error("Please fill in all required fields.");
  }

  const statusValue = getString(formData, "status") || "DRAFT";

  if (!["DRAFT", "PUBLISHED", "CLOSED"].includes(statusValue)) {
    throw new Error("Invalid job status.");
  }

  return {
    title,
    slug,
    department,
    location,
    type,
    workMode: getString(formData, "workMode") || null,
    experience: getString(formData, "experience") || null,
    salary: getString(formData, "salary") || null,
    description,
    responsibilities: getString(formData, "responsibilities") || null,
    requirements: getString(formData, "requirements") || null,
    status: statusValue as JobStatus,
  };
}

export async function createJob(formData: FormData) {
  await verifyAdmin();

  const data = getJobData(formData);

  const existingJob = await prisma.job.findUnique({
    where: { slug: data.slug },
    select: { id: true },
  });

  if (existingJob) {
    throw new Error("This job URL already exists. Please use a different slug.");
  }

  await prisma.job.create({ data });

  revalidatePath("/admin-dashboard/jobs");
  revalidatePath("/company/careers");

  redirect("/admin-dashboard/jobs");
}

export async function updateJob(id: string, formData: FormData) {
  await verifyAdmin();

  if (!id) {
    throw new Error("Job ID is missing.");
  }

  const data = getJobData(formData);

  const existingJob = await prisma.job.findFirst({
    where: {
      slug: data.slug,
      NOT: { id },
    },
    select: { id: true },
  });

  if (existingJob) {
    throw new Error("This job URL is already used by another job.");
  }

  await prisma.job.update({
    where: { id },
    data,
  });

  revalidatePath("/admin-dashboard/jobs");
  revalidatePath(`/admin-dashboard/jobs/${id}/edit`);
  revalidatePath("/company/careers");

  redirect("/admin-dashboard/jobs");
}
