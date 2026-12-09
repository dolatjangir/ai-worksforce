
"use server";

import { auth } from "@/auth";
import { prisma } from "../../../../../lib/prisma";
import { revalidatePath } from "next/cache";

export type ProfileState = {
  success: boolean;
  message: string;
};

export async function updateJobseekerProfile(
  _previousState: ProfileState,
  formData: FormData
): Promise<ProfileState> {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "JOBSEEKER") {
      return {
        success: false,
        message: "You are not authorized to update this profile.",
      };
    }

    const fullName = String(formData.get("fullName") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const qualification = String(formData.get("qualification") || "").trim();
    const knowledgeLevel = String(formData.get("knowledgeLevel") || "").trim();
    const description = String(formData.get("description") || "").trim();

    if (!fullName || !phone) {
      return {
        success: false,
        message: "Full name and phone number are required.",
      };
    }

    if (fullName.length > 100 || phone.length > 20) {
      return {
        success: false,
        message: "Please check the length of your name or phone number.",
      };
    }

    const result = await prisma.jobseeker.updateMany({
      where: {
        id: session.user.id,
      },
      data: {
        fullName,
        phone,
        qualification,
        knowledgeLevel,
        description,
      },
    });

    if (result.count === 0) {
      return {
        success: false,
        message: "Profile not found.",
      };
    }

    revalidatePath("/client-dashboard/jobseeker");
    revalidatePath("/client-dashboard/jobseeker/profile");

    return {
      success: true,
      message: "Your profile has been updated successfully.",
    };
  } catch (error) {
    console.error("Jobseeker profile update error:", error);

    return {
      success: false,
      message: "Something went wrong. Please try again.",
    };
  }
}
