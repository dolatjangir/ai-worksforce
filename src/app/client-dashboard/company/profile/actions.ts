
"use server";

import { auth } from "@/auth";

import { revalidatePath } from "next/cache";
import { prisma } from "../../../../../lib/prisma";

export type ProfileState = {
  success?: boolean;
  message?: string;
  errors?: {
    companyName?: string;
    contactPerson?: string;
    phone?: string;
  };
};

export async function updateCompanyProfile(
  _previousState: ProfileState,
  formData: FormData
): Promise<ProfileState> {
  try {
    // Verify logged-in user
    const session = await auth();

    if (!session?.user?.id) {
      return {
        success: false,
        message: "Please login to update your profile.",
      };
    }

    if (session.user.role !== "COMPANY") {
      return {
        success: false,
        message: "You are not authorized to update this profile.",
      };
    }

    // Get form values
    const companyName = String(formData.get("companyName") || "").trim();
    const contactPerson = String(formData.get("contactPerson") || "").trim();
    const phone = String(formData.get("phone") || "").trim();

    // Validate fields
    const errors: NonNullable<ProfileState["errors"]> = {};

    if (!companyName) {
      errors.companyName = "Company name is required.";
    } else if (companyName.length > 150) {
      errors.companyName = "Company name cannot exceed 150 characters.";
    }

    if (!contactPerson) {
      errors.contactPerson = "Contact person is required.";
    } else if (contactPerson.length > 120) {
      errors.contactPerson = "Contact person cannot exceed 120 characters.";
    }

    const phoneDigits = phone.replace(/\D/g, "");

    if (!phone) {
      errors.phone = "Phone number is required.";
    } else if (
      phone.length > 30 ||
      phoneDigits.length < 7 ||
      phoneDigits.length > 15 ||
      !/^[+\d\s()-]+$/.test(phone)
    ) {
      errors.phone = "Enter a valid phone number.";
    }

    if (Object.keys(errors).length > 0) {
      return {
        success: false,
        message: "Please correct the highlighted fields.",
        errors,
      };
    }

    // Update only the currently logged-in company
    const result = await prisma.company.updateMany({
      where: {
        id: session.user.id,
      },
      data: {
        companyName,
        contactPerson,
        phone,
      },
    });

    if (result.count === 0) {
      return {
        success: false,
        message: "Company profile not found.",
      };
    }

    // Refresh affected pages
    revalidatePath("/client-dashboard/company");
    revalidatePath("/client-dashboard/company/profile");

    return {
      success: true,
      message: "Your company profile has been updated successfully.",
    };
  } catch (error) {
    console.error("Company Profile Update Error:", error);

    return {
      success: false,
      message: "Something went wrong. Please try again.",
    };
  }
}
