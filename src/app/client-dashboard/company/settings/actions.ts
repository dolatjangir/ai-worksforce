
"use server";

import { auth } from "@/auth";
import { prisma } from "../../../../../lib/prisma";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

export type PasswordState = {
  success?: boolean;
  message?: string;
  errors?: {
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  };
};

export async function updateCompanyPassword(
  _previousState: PasswordState,
  formData: FormData
): Promise<PasswordState> {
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
        message: "You are not authorized to perform this action.",
      };
    }

    // 3. Get password fields
    const currentPassword = String(
      formData.get("currentPassword") || ""
    );

    const newPassword = String(
      formData.get("newPassword") || ""
    );

    const confirmPassword = String(
      formData.get("confirmPassword") || ""
    );

    // 4. Validate fields
    const errors: NonNullable<PasswordState["errors"]> = {};

    if (!currentPassword) {
      errors.currentPassword = "Current password is required.";
    }

    if (!newPassword) {
      errors.newPassword = "New password is required.";
    } else if (newPassword.length < 8) {
      errors.newPassword = "Password must contain at least 8 characters.";
    } else if (newPassword.length > 72) {
      errors.newPassword = "Password cannot exceed 72 characters.";
    } else if (
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword)
    ) {
      errors.newPassword =
        "Use at least one uppercase letter, one lowercase letter and one number.";
    }

    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your new password.";
    } else if (newPassword !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }

    if (Object.keys(errors).length > 0) {
      return {
        success: false,
        message: "Please correct the highlighted fields.",
        errors,
      };
    }

    if (currentPassword === newPassword) {
      return {
        success: false,
        message: "Your new password must be different from your current password.",
      };
    }

    // 5. Fetch logged-in company
    const company = await prisma.company.findUnique({
      where: {
        id: session.user.id,
      },
      select: {
        id: true,
        passwordHash: true,
      },
    });

    if (!company) {
      return {
        success: false,
        message: "Company account not found.",
      };
    }

    // 6. Verify current password
    const passwordMatches = await bcrypt.compare(
      currentPassword,
      company.passwordHash
    );

    if (!passwordMatches) {
      return {
        success: false,
        message: "Your current password is incorrect.",
        errors: {
          currentPassword: "Current password is incorrect.",
        },
      };
    }

    // 7. Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // 8. Update password
    await prisma.company.update({
      where: {
        id: company.id,
      },
      data: {
        passwordHash: hashedPassword,
      },
    });

    revalidatePath("/client-dashboard/company/settings");

    return {
      success: true,
      message: "Your password has been changed successfully.",
    };
  } catch (error) {
    console.error("Company Password Update Error:", error);

    return {
      success: false,
      message: "Unable to change password. Please try again.",
    };
  }
}
