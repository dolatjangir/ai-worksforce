
"use client";

import { useRef, useState, useActionState, type FormEvent, type ChangeEvent } from "react";
import {
  X,
  Building2,
  UserRound,
  Upload,
  FileText,
  ImagePlus,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronDown,
  LockKeyhole,
  Mail,
  Phone,
  User,
} from "lucide-react";

type RegisterModalProps = {
  open: boolean;
  onClose: () => void;
};

type TabType = "company" | "jobseeker";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071744] outline-none transition placeholder:text-slate-400 focus:border-[#0876ed] focus:ring-4 focus:ring-blue-50";

const labelClass =
  "mb-1.5 block text-sm font-semibold text-[#071744]";



type ActionState = {
  success: boolean;
  message: string;
};

const initialState: ActionState = {
  success: false,
  message: "",
};

// ==========================================
// COMPANY REGISTRATION
// ==========================================

async function companyRegisterAction(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const response = await fetch("/api/register/company", {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      return {
        success: false,
        message: result.message || "Company registration failed.",
      };
    }

    return {
      success: true,
      message: result.message || "Company registered successfully!",
    };
  } catch (error) {
    console.error("COMPANY REGISTRATION ERROR:", error);

    return {
      success: false,
      message: "Something went wrong. Please try again.",
    };
  }
}

// ==========================================
// JOBSEEKER REGISTRATION
// ==========================================



async function jobSeekerRegisterAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    console.log("1. Jobseeker registration started");

    const profileImage = formData.get("profileImage");
    const resume = formData.get("resume");

    // Validate profile image
    if (!(profileImage instanceof File) || profileImage.size === 0) {
      return {
        success: false,
        message: "Please select a profile image.",
      };
    }

    // Validate resume
    if (!(resume instanceof File) || resume.size === 0) {
      return {
        success: false,
        message: "Please select your resume.",
      };
    }

    console.log("2. Files validated");

    // --------------------------------
    // UPLOAD IMAGE TO SERVER API
    // --------------------------------

    const imageFormData = new FormData();
    imageFormData.append("file", profileImage);

    console.log("3. Uploading image to Cloudinary");

    const imageResponse = await fetch(
      "/api/upload/profile-image",
      {
        method: "POST",
        body: imageFormData,
      }
    );

    const imageResult = await imageResponse.json();

    if (!imageResponse.ok || !imageResult.success || !imageResult.imageUrl) {
      console.error("Cloudinary upload failed:", imageResult);

      return {
        success: false,
        message: imageResult.message || "Profile image upload failed.",
      };
    }

    const profileImageUrl: string = imageResult.imageUrl;

    console.log("4. Cloudinary upload successful");

    // --------------------------------
    // PREPARE JOBSEEKER REGISTRATION
    // --------------------------------

    const registrationData = new FormData();

    for (const [key, value] of formData.entries()) {
      if (key === "profileImage") {
        continue;
      }

      if (key === "skills" && typeof value === "string") {
        const skills = value
          .split(",")
          .map((skill) => skill.trim())
          .filter(Boolean);

        registrationData.append("skills", JSON.stringify(skills));
      } else if (key === "projects" && typeof value === "string") {
        const projects = value.trim()
          ? [{ description: value.trim() }]
          : [];

        registrationData.append("projects", JSON.stringify(projects));
      } else {
        registrationData.append(key, value);
      }
    }

    // Add Cloudinary URL instead of original image file
    registrationData.append("profileImage", profileImageUrl);

    // --------------------------------
    // CALL JOBSEEKER REGISTRATION API
    // --------------------------------

    console.log("5. Calling Jobseeker registration API");

    const response = await fetch("/api/register/jobseeker", {
      method: "POST",
      body: registrationData,
    });

    const result = await response.json();

    console.log("6. Jobseeker API response:", result);

    return {
      success: response.ok && result.success,
      message: result.message || "Registration failed.",
    };
  } catch (error) {
    console.error("JOBSEEKER REGISTRATION ERROR:", error);

    return {
      success: false,
      message: "Something went wrong. Please try again.",
    };
  }
}







export default function RegisterModal({
  open,
  onClose,
}: RegisterModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>("company");

  const [resume, setResume] = useState<File | null>(null);
  const [profileImage, setProfileImage] = useState<File | null>(null);

  const [imagePreview, setImagePreview] = useState<string | null>(null);

const [
  companyState,
  companyAction,
  isCompanyPending,
] = useActionState(
  companyRegisterAction,
  initialState
);

const [
  jobSeekerState,
  jobSeekerAction,
  isJobSeekerPending,
] = useActionState(
  jobSeekerRegisterAction,
  initialState
);

  const resumeRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  // Resume upload
  const handleResumeChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Please upload a PDF, DOC or DOCX file.");
      e.target.value = "";
      return;
    }

    setResume(file);
  };

  // Profile image upload
  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

if (!allowedTypes.includes(file.type)) {
  alert("Please upload a JPG, PNG or WEBP image.");
  e.target.value = "";
  return;
}

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setProfileImage(file);

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
  };



  const switchTab = (tab: TabType) => {
    setActiveTab(tab);
  };

  const closeModal = () => {
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#071744]/65 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      {/* MODAL */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="register-title"
        className="relative flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-3xl"
      >

        {/* HEADER */}
        <div className="relative shrink-0 overflow-hidden bg-[#071744] px-5 py-6 sm:px-8 sm:py-7">

          <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-blue-500/20 blur-3xl" />

          <div className="relative flex items-start justify-between">

            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-400/10 px-3 py-1.5 text-xs font-bold text-blue-300">
                <CheckCircle2 size={14} />
                AI WorksForce Registration
              </div>

              <h2
                id="register-title"
                className="text-2xl font-extrabold text-white sm:text-3xl"
              >
                Create Your Account
              </h2>

              <p className="mt-2 text-sm text-slate-300">
                Join AI WorksForce and get started today.
              </p>
            </div>

            <button
              type="button"
              onClick={closeModal}
              aria-label="Close registration popup"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
            >
              <X size={20} />
            </button>

          </div>
        </div>

        {/* TABS */}
        <div className="shrink-0 border-b border-slate-100 bg-white px-5 pt-5 sm:px-8">

          <div className="grid grid-cols-2 gap-3">

            <button
              type="button"
              onClick={() => switchTab("company")}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3.5 text-sm font-bold transition-all ${
                activeTab === "company"
                  ? "border-[#0876ed] bg-[#0876ed] text-white shadow-md shadow-blue-100"
                  : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50"
              }`}
            >
              <Building2 size={19} />
              Company
            </button>

            <button
              type="button"
              onClick={() => switchTab("jobseeker")}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3.5 text-sm font-bold transition-all ${
                activeTab === "jobseeker"
                  ? "border-[#0876ed] bg-[#0876ed] text-white shadow-md shadow-blue-100"
                  : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50"
              }`}
            >
              <UserRound size={19} />
              Job Seeker
            </button>

          </div>

          <p className="py-3 text-center text-xs text-slate-500">
            {activeTab === "company"
              ? "Register your company and share your project requirements."
              : "Create your professional profile and showcase your skills."}
          </p>

        </div>

        {/* SCROLLABLE FORM CONTENT */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-6 sm:px-8 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">

          {/* =====================================
              COMPANY REGISTRATION
          ====================================== */}
          {activeTab === "company" && (

           <form
  action={companyAction}
  className="space-y-5"
>

              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#0876ed]">
                  <Building2 size={22} />
                </div>

                <div>
                  <h3 className="font-bold text-[#071744]">
                    Company Registration
                  </h3>
                  <p className="text-xs text-slate-500">
                    Tell us about your business and project.
                  </p>
                </div>
              </div>

              {/* COMPANY DETAILS */}
              <div className="grid gap-4 sm:grid-cols-2">

                <div>
                  <label className={labelClass}>
                    Company Name *
                  </label>

                  <input
                    required
                    name="companyName"
                    placeholder="Enter company name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Contact Person *
                  </label>

                  <input
                    required
                    name="contactPerson"
                    placeholder="Enter contact person name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Business Email *
                  </label>

                  <input
                    required
                    type="email"
                    name="email"
                    placeholder="company@example.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Phone Number *
                  </label>

                  <input
                    required
                    type="tel"
                    name="phone"
                    placeholder="+91 00000 00000"
                    className={inputClass}
                  />
                </div>

              </div>

              {/* PROJECT DETAILS */}
              <div className="border-t border-slate-100 pt-5">

                <div className="mb-4 flex items-center gap-2">
                  <BriefcaseBusiness
                    size={19}
                    className="text-[#0876ed]"
                  />

                  <h3 className="font-bold text-[#071744]">
                    Project Requirements
                  </h3>
                </div>

                <div className="space-y-4">

                  <div>
                    <label className={labelClass}>
                      Project Title *
                    </label>

                    <input
                      required
                      name="projectTitle"
                      placeholder="e.g. AI-powered CRM Development"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Project Description *
                    </label>

                    <textarea
                      required
                      name="projectDescription"
                      rows={4}
                      placeholder="Describe your project, objectives and requirements..."
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Expert Skills Required *
                    </label>

                    <textarea
                      required
                      name="expertSkillsRequired"
                      rows={3}
                      placeholder="e.g. React, Next.js, Python, AI/ML, Node.js..."
                      className={`${inputClass} resize-none`}
                    />

                    <p className="mt-1.5 text-xs text-slate-400">
                      Mention the technical skills and expertise needed for your project.
                    </p>
                  </div>

                </div>
              </div>

              {/* PASSWORD */}
              <div className="border-t border-slate-100 pt-5">

                <label className={labelClass}>
                  Create Password *
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    required
                    type="password"
                    name="password"
                    minLength={8}
                    placeholder="Minimum 8 characters"
                    className={`${inputClass} pl-11`}
                  />
                </div>

              </div>

              {/* SUBMIT */}
              <button
  type="submit"
  disabled={isCompanyPending}
  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0876ed] px-5 py-3.5 text-sm font-bold text-white disabled:opacity-60"
>
  {isCompanyPending ? "Submitting..." : "Register as Company"}
</button>
{companyState.message && (
  <p
    className={
      companyState.success
        ? "text-green-600 text-sm"
        : "text-red-600 text-sm"
    }
  >
    {companyState.message}
  </p>
)}
            </form>
          )}

          {/* =====================================
              JOB SEEKER REGISTRATION
          ====================================== */}
          {activeTab === "jobseeker" && (

           <form
  action={jobSeekerAction}
  className="space-y-5"
>

              <div className="flex items-center gap-3 border-b border-slate-100 pb-4">

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#0876ed]">
                  <UserRound size={22} />
                </div>

                <div>
                  <h3 className="font-bold text-[#071744]">
                    Job Seeker Registration
                  </h3>

                  <p className="text-xs text-slate-500">
                    Create your professional developer profile.
                  </p>
                </div>

              </div>

              {/* PROFILE IMAGE */}
              <div>

                <label className={labelClass}>
                  Profile Image *
                </label>

                <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-blue-200 bg-[#f7fbff] p-5 sm:flex-row">

                  <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-blue-100 shadow-sm">

                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Profile preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserRound
                        size={38}
                        className="text-[#0876ed]"
                      />
                    )}

                  </div>

                  <div className="text-center sm:text-left">

                    <p className="font-bold text-[#071744]">
                      Upload your profile picture
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      JPG, PNG or other image formats. Maximum 5 MB.
                    </p>

                    <input
                      ref={imageRef}
                      type="file"
                      name="profileImage"
                      accept="image/*"
                      onChange={handleImageChange}
                      
                      className="hidden"
                    />

                    <button
                      type="button"
                      onClick={() => imageRef.current?.click()}
                      className="mt-3 inline-flex items-center gap-2 rounded-lg border border-[#0876ed] bg-white px-4 py-2 text-xs font-bold text-[#0876ed] transition hover:bg-blue-50"
                    >
                      <ImagePlus size={15} />
                      Choose Image
                    </button>

                    {profileImage && (
                      <p className="mt-2 max-w-[220px] truncate text-xs font-medium text-green-600">
                        {profileImage.name}
                      </p>
                    )}

                  </div>

                </div>

              </div>

              {/* PERSONAL DETAILS */}
              <div className="grid gap-4 sm:grid-cols-2">

                <div>
                  <label className={labelClass}>
                    Full Name *
                  </label>

                  <input
                    required
                    name="fullName"
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Email Address *
                  </label>

                  <input
                    required
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Phone Number *
                  </label>

                  <input
                    required
                    type="tel"
                    name="phone"
                    placeholder="+91 00000 00000"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>
                    Qualification *
                  </label>

                  <input
                    required
                    name="qualification"
                    placeholder="e.g. BCA, MCA, B.Tech"
                    className={inputClass}
                  />
                </div>

              </div>

              {/* KNOWLEDGE LEVEL */}
              <div>

                <label className={labelClass}>
                  Knowledge Level *
                </label>

                <div className="relative">

                  <select
                    required
                    name="knowledgeLevel"
                    defaultValue=""
                    className={`${inputClass} appearance-none pr-10`}
                  >
                    <option value="" disabled>
                      Select your knowledge level
                    </option>

                    <option value="Basic">Basic</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Expert">Expert</option>

                  </select>

                  <ChevronDown
                    size={17}
                    className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                </div>

              </div>

              {/* SKILLS */}
              <div>

                <label className={labelClass}>
                  Technical Skills *
                </label>

                <input
                  required
                  name="skills"
                  placeholder="e.g. React, Python, JavaScript, AI/ML"
                  className={inputClass}
                />

              </div>

              {/* PROJECTS */}
              <div>

                <label className={labelClass}>
                  Projects *
                </label>

                <textarea
                  required
                  name="projects"
                  rows={3}
                  placeholder="Describe your projects, technologies used and your contributions..."
                  className={`${inputClass} resize-none`}
                />

              </div>

              {/* RESUME UPLOAD */}
              <div>

                <label className={labelClass}>
                  Upload Resume *
                </label>

                <div className="rounded-xl border border-dashed border-blue-200 bg-[#f7fbff] p-5">

                  <input
                    ref={resumeRef}
                    type="file"
                    name="resume"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleResumeChange}
                   
                    className="hidden"
                  />

                  <div className="flex flex-col items-center text-center">

                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-[#0876ed]">
                      <Upload size={23} />
                    </div>

                    <p className="mt-3 text-sm font-bold text-[#071744]">
                      Upload your resume
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      PDF, DOC or DOCX
                    </p>

                    <button
                      type="button"
                      onClick={() => resumeRef.current?.click()}
                      className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#0876ed] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#0663c9]"
                    >
                      <Upload size={15} />
                      Browse Files
                    </button>

                    {resume && (
                      <div className="mt-4 flex max-w-full items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-left">

                        <FileText
                          size={18}
                          className="shrink-0 text-green-600"
                        />

                        <span className="max-w-[230px] truncate text-xs font-semibold text-green-700">
                          {resume.name}
                        </span>

                        <button
                          type="button"
                          onClick={() => {
                            setResume(null);
                            if (resumeRef.current) {
                              resumeRef.current.value = "";
                            }
                          }}
                          className="ml-1 text-green-700 hover:text-red-600"
                          aria-label="Remove resume"
                        >
                          <X size={16} />
                        </button>

                      </div>
                    )}

                  </div>

                </div>

              </div>

              {/* DESCRIPTION */}
              <div>

                <label className={labelClass}>
                  About Yourself / Description *
                </label>

                <textarea
                  required
                  name="description"
                  rows={4}
                  placeholder="Tell us about yourself, your experience, interests and career goals..."
                  className={`${inputClass} resize-none`}
                />

              </div>

              {/* PASSWORD */}
              <div>

                <label className={labelClass}>
                  Create Password *
                </label>

                <div className="relative">

                  <LockKeyhole
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    required
                    type="password"
                    name="password"
                    minLength={8}
                    placeholder="Minimum 8 characters"
                    className={`${inputClass} pl-11`}
                  />

                </div>

              </div>

              {/* SUBMIT */}
             <button
  type="submit"
  disabled={isJobSeekerPending}
  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0876ed] px-5 py-3.5 text-sm font-bold text-white disabled:opacity-60"
>
  {isJobSeekerPending
    ? "Submitting..."
    : "Register as Job Seeker"}
</button>

{jobSeekerState.message && (
  <p
    className={
      jobSeekerState.success
        ? "text-green-600 text-sm"
        : "text-red-600 text-sm"
    }
  >
    {jobSeekerState.message}
  </p>
)}

            </form>
          )}

        </div>

        {/* FOOTER */}
        <div className="shrink-0 border-t border-slate-100 bg-white px-5 py-4 text-center sm:px-8">

          <p className="text-xs text-slate-500">
            Already have an account?{" "}
            <a
              href="/login"
              className="font-bold text-[#0876ed] hover:underline"
            >
              Sign In
            </a>
          </p>

          <p className="mt-2 text-[10px] text-slate-400">
            © {new Date().getFullYear()} AI WorksForce. All rights reserved.
          </p>

        </div>

      </div>
    </div>
  );
}
