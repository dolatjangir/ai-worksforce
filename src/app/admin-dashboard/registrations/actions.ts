
"use server";

import { auth } from "@/auth";
import { prisma } from "../../../../lib/prisma";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";

export type RegistrationState = {
  success: boolean;
  message: string;
};

const PAGE_PATH = "/admin-dashboard/registrations";

async function verifyAdmin() {
  const session = await auth();

  if (!session?.user?.id || session.user.role !== "ADMIN") {
    throw new Error("Unauthorized. Admin access required.");
  }
}

function getText(formData: FormData, key: string) {
  return String(formData.get(key) || "").trim();
}

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePassword(password: string) {
  return (
    password.length >= 8 &&
    password.length <= 72 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password)
  );
}

async function checkEmailAvailable(email: string) {
  const [admin, company, jobseeker] = await Promise.all([
    prisma.adminUser.findUnique({ where: { email } }),
    prisma.company.findUnique({ where: { email } }),
    prisma.jobseeker.findUnique({ where: { email } }),
  ]);

  return !admin && !company && !jobseeker;
}

function refreshRegistrationPages() {
  revalidatePath(PAGE_PATH);
  revalidatePath("/admin-dashboard");
}

/* =========================================
   COMPANY: CREATE
========================================= */

export async function createCompany(
  _previousState: RegistrationState,
  formData: FormData
): Promise<RegistrationState> {
  try {
    await verifyAdmin();

    const companyName = getText(formData, "companyName");
    // const contactPerson = getText(formData, "contactPerson");
    const contactPerson = "N/A";
const projectTitle = "N/A";
    const email = getText(formData, "email").toLowerCase();
    const phone = getText(formData, "phone");
    const password = getText(formData, "password");
    // const projectTitle = getText(formData, "projectTitle");
    const projectDescription = getText(formData, "projectDescription");
    const expertSkillsRequired = getText(formData, "expertSkillsRequired");

    if (!companyName ||  !email || !phone) {
      return {
        success: false,
        message: "Please fill in all required company fields.",
      };
    }

    if (!validateEmail(email)) {
      return { success: false, message: "Enter a valid email address." };
    }

    if (!validatePassword(password)) {
      return {
        success: false,
        message: "Password needs 8 characters, uppercase, lowercase and a number.",
      };
    }

    if (!(await checkEmailAvailable(email))) {
      return {
        success: false,
        message: "This email is already registered.",
      };
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.company.create({
      data: {
        companyName,
        contactPerson,
        email,
        phone,
        passwordHash,
        projectTitle,
        projectDescription,
        expertSkillsRequired,
        isActive: true,
      },
    });

    refreshRegistrationPages();

    return {
      success: true,
      message: "Company registered successfully.",
    };
  } catch (error) {
    console.error("Create company error:", error);

    return {
      success: false,
      message: "Unable to create company. Please try again.",
    };
  }
}

/* =========================================
   COMPANY: UPDATE
========================================= */

export async function updateCompany(
  _previousState: RegistrationState,
  formData: FormData
): Promise<RegistrationState> {
  try {
    await verifyAdmin();

    const id = getText(formData, "id");
    const companyName = getText(formData, "companyName");
    // const contactPerson = getText(formData, "contactPerson");
    const contactPerson = "N/A";
const projectTitle = "N/A";
    const phone = getText(formData, "phone");
    // const projectTitle = getText(formData, "projectTitle");
    const projectDescription = getText(formData, "projectDescription");
    
    const expertSkillsRequired = getText(formData, "expertSkillsRequired");

    if (!id || !companyName  || !phone) {
      return {
        success: false,
        message: "Please fill in all required fields.",
      };
    }

    const result = await prisma.company.updateMany({
      where: { id },
      data: {
        companyName,
        contactPerson,
        phone,
        projectTitle,
        projectDescription,
        expertSkillsRequired,
      },
    });

    if (result.count === 0) {
      return { success: false, message: "Company not found." };
    }

    refreshRegistrationPages();

    return {
      success: true,
      message: "Company details updated successfully.",
    };
  } catch (error) {
    console.error("Update company error:", error);

    return {
      success: false,
      message: "Unable to update company.",
    };
  }
}

/* =========================================
   JOBSEEKER: CREATE
========================================= */

export async function createJobseeker(
  _previousState: RegistrationState,
  formData: FormData
): Promise<RegistrationState> {
  try {
    await verifyAdmin();

    const fullName = getText(formData, "fullName");
    const email = getText(formData, "email").toLowerCase();
    const phone = getText(formData, "phone");
    const qualification = getText(formData, "qualification");
    const knowledgeLevel = getText(formData, "knowledgeLevel");
    const description = getText(formData, "description");
    const password = getText(formData, "password");

    if (!fullName || !email || !phone) {
      return {
        success: false,
        message: "Name, email and phone are required.",
      };
    }

    if (!validateEmail(email)) {
      return { success: false, message: "Enter a valid email address." };
    }

    if (!validatePassword(password)) {
      return {
        success: false,
        message: "Password needs 8 characters, uppercase, lowercase and a number.",
      };
    }

    if (!(await checkEmailAvailable(email))) {
      return {
        success: false,
        message: "This email is already registered.",
      };
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await prisma.jobseeker.create({
      data: {
        fullName,
        email,
        phone,
        qualification,
        knowledgeLevel,
        description,
        passwordHash,
        isActive: true,
      },
    });

    refreshRegistrationPages();

    return {
      success: true,
      message: "Jobseeker registered successfully.",
    };
  } catch (error) {
    console.error("Create jobseeker error:", error);

    return {
      success: false,
      message: "Unable to create jobseeker. Please try again.",
    };
  }
}

// Jobseekers added by an admin need no separate approval.
export async function approveAdminJobseeker(email: string) {
  await verifyAdmin();

  await prisma.jobseeker.update({
    where: { email: email.trim().toLowerCase() },
    data: { approvalStatus: "APPROVED" },
  });

  refreshRegistrationPages();
}

/* =========================================
   JOBSEEKER: UPDATE
========================================= */

export async function updateJobseeker(
  _previousState: RegistrationState,
  formData: FormData
): Promise<RegistrationState> {
  try {
    await verifyAdmin();

    const id = getText(formData, "id");
    const fullName = getText(formData, "fullName");
    const phone = getText(formData, "phone");
    const qualification = getText(formData, "qualification");
    // const knowledgeLevel = getText(formData, "knowledgeLevel");
    const profileImage = getText(formData, "profileImage");
    const description = getText(formData, "description");
        const adminComment = getText(formData, "adminComment").slice(0, 2000) || null;
    if (!id || !fullName || !phone) {
      return {
        success: false,
        message: "Name and phone are required.",
      };
    }

    const result = await prisma.jobseeker.updateMany({
      where: { id },
      data: {
        fullName,
        phone,
        qualification,
        // knowledgeLevel, // hidden in Edit, so keep the saved value
        description,
         adminComment,
        // Only replaced when a new image was uploaded.
        ...(profileImage.startsWith("https://res.cloudinary.com/")
          ? { profileImage }
          : {}),
      },
    });

    if (result.count === 0) {
      return { success: false, message: "Jobseeker not found." };
    }

    refreshRegistrationPages();

    return {
      success: true,
      message: "Jobseeker details updated successfully.",
    };
  } catch (error) {
    console.error("Update jobseeker error:", error);

    return {
      success: false,
      message: "Unable to update jobseeker.",
    };
  }
}

/* =========================================
   COMPANY: ACTIVATE / DEACTIVATE
========================================= */

export async function setCompanyStatus(formData: FormData) {
  await verifyAdmin();

  const id = getText(formData, "id");
  const isActive = formData.get("isActive") === "true";

  if (!id) throw new Error("Company ID is required.");

  await prisma.company.updateMany({
    where: { id },
    data: { isActive },
  });

  refreshRegistrationPages();
}

/* =========================================
   JOBSEEKER: ACTIVATE / DEACTIVATE
========================================= */

export async function setJobseekerStatus(formData: FormData) {
  await verifyAdmin();

  const id = getText(formData, "id");
  const isActive = formData.get("isActive") === "true";

  if (!id) throw new Error("Jobseeker ID is required.");

  await prisma.jobseeker.updateMany({
    where: { id },
    data: { isActive },
  });

  refreshRegistrationPages();
}
