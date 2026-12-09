
"use server";

import { auth } from "@/auth";
import { prisma } from "../../../../../lib/prisma";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

export type PasswordState = {
  success: boolean;
  message: string;
};

export async function updateJobseekerPassword(
  _previousState: PasswordState,
  formData: FormData
): Promise<PasswordState> {
  try {
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "JOBSEEKER") {
      return {
        success: false,
        message: "You are not authorized to perform this action.",
      };
    }

    const currentPassword = String(formData.get("currentPassword") || "");
    const newPassword = String(formData.get("newPassword") || "");
    const confirmPassword = String(formData.get("confirmPassword") || "");

    if (!currentPassword || !newPassword || !confirmPassword) {
      return {
        success: false,
        message: "Please fill in all password fields.",
      };
    }

    if (newPassword.length < 8 || newPassword.length > 72) {
      return {
        success: false,
        message: "Password must be between 8 and 72 characters.",
      };
    }

    if (
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword)
    ) {
      return {
        success: false,
        message:
          "Password must contain an uppercase letter, a lowercase letter, and a number.",
      };
    }

    if (newPassword !== confirmPassword) {
      return {
        success: false,
        message: "New password and confirm password do not match.",
      };
    }

    if (currentPassword === newPassword) {
      return {
        success: false,
        message: "Your new password must be different from the current password.",
      };
    }

    const jobseeker = await prisma.jobseeker.findUnique({
      where: {
        id: session.user.id,
      },
      select: {
        id: true,
        passwordHash: true,
      },
    });

    if (!jobseeker) {
      return {
        success: false,
        message: "Jobseeker account not found.",
      };
    }

    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      jobseeker.passwordHash
    );

    if (!isPasswordValid) {
      return {
        success: false,
        message: "Your current password is incorrect.",
      };
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await prisma.jobseeker.update({
      where: {
        id: jobseeker.id,
      },
      data: {
        passwordHash: hashedPassword,
      },
    });

    revalidatePath("/client-dashboard/jobseeker/settings");

    return {
      success: true,
      message: "Your password has been changed successfully.",
    };
  } catch (error) {
    console.error("Jobseeker password update error:", error);

    return {
      success: false,
      message: "Unable to update password. Please try again.",
    };
  }
}