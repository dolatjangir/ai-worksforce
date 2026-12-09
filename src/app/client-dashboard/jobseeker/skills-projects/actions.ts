
"use server";

import { auth } from "@/auth";
import { prisma } from "../../../../../lib/prisma";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";

export type SkillsProjectsState = {
  success: boolean;
  message: string;
};

export async function updateSkillsProjects(
  _previousState: SkillsProjectsState,
  formData: FormData
): Promise<SkillsProjectsState> {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "JOBSEEKER") {
      return {
        success: false,
        message: "You are not authorized to make this update.",
      };
    }

    const skillsRaw = String(formData.get("skillsJson") || "[]");
    const projectsRaw = String(formData.get("projectsJson") || "[]");

    let skills: unknown;
    let projects: unknown;

    try {
      skills = JSON.parse(skillsRaw);
      projects = JSON.parse(projectsRaw);
    } catch {
      return {
        success: false,
        message: "Invalid form data. Please check your entries.",
      };
    }

    if (
      !Array.isArray(skills) ||
      !skills.every(
        (skill) => typeof skill === "string" && skill.trim().length > 0
      )
    ) {
      return {
        success: false,
        message: "Please enter valid skills.",
      };
    }

    if (skills.length > 50) {
      return {
        success: false,
        message: "You can add a maximum of 50 skills.",
      };
    }

    const cleanedSkills = [...new Set(
      skills.map((skill: string) => skill.trim())
    )];

    if (
      !Array.isArray(projects) ||
      projects.length > 20 ||
      !projects.every(
        (project) =>
          project !== null &&
          typeof project === "object" &&
          !Array.isArray(project) &&
          typeof project.title === "string" &&
          typeof project.description === "string"
      )
    ) {
      return {
        success: false,
        message: "Please enter valid project details.",
      };
    }

    const cleanedProjects = projects.map((project: {
      title: string;
      description: string;
    }) => ({
      title: project.title.trim(),
      description: project.description.trim(),
    }));

    if (
      cleanedProjects.some(
        (project) =>
          !project.title ||
          project.title.length > 150 ||
          project.description.length > 3000
      )
    ) {
      return {
        success: false,
        message: "Each project needs a title. Please check project lengths.",
      };
    }

    const result = await prisma.jobseeker.updateMany({
      where: {
        id: session.user.id,
      },
      data: {
        skills: cleanedSkills as Prisma.InputJsonValue,
        projects: cleanedProjects as Prisma.InputJsonValue,
      },
    });

    if (result.count === 0) {
      return {
        success: false,
        message: "Jobseeker account not found.",
      };
    }

    revalidatePath("/client-dashboard/jobseeker");
    revalidatePath("/client-dashboard/jobseeker/skills-projects");

    return {
      success: true,
      message: "Your skills and projects have been saved successfully.",
    };
  } catch (error) {
    console.error("Skills and projects update error:", error);

    return {
      success: false,
      message: "Something went wrong. Please try again.",
    };
  }
}
