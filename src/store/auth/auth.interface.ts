
// ==========================================
// USER ROLES
// ==========================================

export type UserRole = "ADMIN" | "COMPANY" | "JOBSEEKER";

// ==========================================
// EXISTING ADMIN STRUCTURE
// Keep existing Admin fields for compatibility
// ==========================================

export interface Admin {
  _id?: string;
  name: string;
  email: string;
  password?: string;
  role: "administrator" | "city_admin" | "user" | "client_admin";
  city?: string;
  phone?: string;
  status?: "active" | "inactive";
  AddressLine1?: string;
  AddressLine2?: string;
  createdBy?: string;
  createdAt?: string;
  updatedAt?: string;
  [key: string]: any;
}

// ==========================================
// COMPANY ACCOUNT
// Aligned with Prisma Company model
// ==========================================

export interface Company {
  id: string;
  role: "COMPANY";
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  projectTitle: string;
  projectDescription: string;
  expertSkillsRequired: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// ==========================================
// JOBSEEKER ACCOUNT
// Aligned with Prisma Jobseeker model
// ==========================================

export interface Jobseeker {
  id: string;
  role: "JOBSEEKER";
  fullName: string;
  email: string;
  phone: string;
  profileImage?: string | null;
  qualification: string;
  knowledgeLevel: string;
  skills?: unknown;
  projects?: unknown;
  resume?: string | null;
  description?: string | null;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// ==========================================
// LOGIN CREDENTIALS
// ==========================================

export interface LoginCredentials {
  email: string;
  password: string;
}

// ==========================================
// EXISTING ADMIN CREATE INPUT
// ==========================================

export interface CreateAdminData {
  name: string;
  email: string;
  password: string;
  role: string;
  city?: string;
  phone?: string;
  status?: string;
  company?: string;
  AddressLine1?: string;
  AddressLine2?: string;
}

// ==========================================
// EXISTING ADMIN UPDATE INPUT
// ==========================================

export interface UpdateAdminDetailsData {
  name?: string;
  email?: string;
  phone?: string;
  city?: string;
  status?: "Active" | "Inactive";
  role?: "administrator" | "city_admin" | "user";
  AddressLine1?: string;
  AddressLine2?: string;
}

// ==========================================
// PASSWORD UPDATE
// ==========================================

export interface UpdatePasswordData {
  oldPassword?: string;
  newPassword: string;
}

// ==========================================
// AUTHENTICATION API RESPONSE
// Supports all three account types
// ==========================================

export interface AuthApiResponse {
  success: boolean;
  message: string;

  role?: UserRole;

  admin?: Admin;
  adminData?: Admin;
  admins?: Admin[];

  company?: Company;
  companyData?: Company;

  jobseeker?: Jobseeker;
  jobseekerData?: Jobseeker;

  token?: string;
}

// ==========================================
// EXISTING USER INTERFACES
// ==========================================

export interface usersGetDataInterface {
  _id: string;
  name: string;
}

export interface userDeleteDialogueInterface {
  _id?: string;
  name: string;
}
