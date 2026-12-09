
"use server";

import { auth } from "@/auth";

import { revalidatePath } from "next/cache";
import { prisma } from "../../../../../lib/prisma";

export type ProjectState = {
  success?: boolean;
  message?: string;
  errors?: {
    projectTitle?: string;
    projectDescription?: string;
    expertSkillsRequired?: string;
  };
};

export async function updateCompanyProject(
  _previousState: ProjectState,
  formData: FormData
): Promise<ProjectState> {
  try {
    // 1. Check authentication
    const session = await auth();

    if (!session?.user?.id) {
      return {
        success: false,
        message: "Please login first.",
      };
    }

    // 2. Check company role
    if (session.user.role !== "COMPANY") {
      return {
        success: false,
        message: "You are not authorized to update this project.",
      };
    }

    // 3. Get form values
    const projectTitle = String(
      formData.get("projectTitle") || ""
    ).trim();

    const projectDescription = String(
      formData.get("projectDescription") || ""
    ).trim();

    const expertSkillsRequired = String(
      formData.get("expertSkillsRequired") || ""
    ).trim();

    // 4. Validate fields
    const errors: NonNullable<ProjectState["errors"]> = {};

    if (projectTitle.length > 200) {
      errors.projectTitle = "Project title cannot exceed 200 characters.";
    }

    if (projectDescription.length > 5000) {
      errors.projectDescription =
        "Description cannot exceed 5000 characters.";
    }

    if (expertSkillsRequired.length > 2000) {
      errors.expertSkillsRequired =
        "Required skills cannot exceed 2000 characters.";
    }

    if (Object.keys(errors).length > 0) {
      return {
        success: false,
        message: "Please correct the highlighted fields.",
        errors,
      };
    }

    // 5. Update only the logged-in company
    const result = await prisma.company.updateMany({
      where: {
        id: session.user.id,
      },
      data: {
        projectTitle: projectTitle ,
        projectDescription: projectDescription ,
        expertSkillsRequired: expertSkillsRequired ,
      },
    });

    if (result.count === 0) {
      return {
        success: false,
        message: "Company account not found.",
      };
    }

    // 6. Refresh dashboard and project page
    revalidatePath("/client-dashboard/company");
    revalidatePath("/client-dashboard/company/projects");

    return {
      success: true,
      message: "Project information updated successfully.",
    };
  } catch (error) {
    console.error("Company Project Update Error:", error);

    return {
      success: false,
      message: "Unable to update project information. Please try again.",
    };
  }
}
