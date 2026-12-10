
"use client";

import {
  useRef,
  useState,
  useActionState,
  type ChangeEvent,
} from "react";

import Link from "next/link";

import {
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
  X,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Settings,
  Zap,
  ChartNoAxesColumnIncreasing,
  TrendingUp,
} from "lucide-react";

// ==========================================
// TYPES
// ==========================================

type TabType = "company" | "jobseeker";

type ActionState = {
  success: boolean;
  message: string;
};

const initialState: ActionState = {
  success: false,
  message: "",
};

const inputClass =
  "h-[52px] w-full rounded-[11px] border border-[#dce2f1] bg-white/70 px-4 text-[15px] text-[#11152d] outline-none placeholder:text-[#7682a7] transition focus:border-[#3165ff] focus:ring-3 focus:ring-[#3165ff]/10";

const labelClass =
  "mb-2 block text-[14px] font-semibold text-[#10142c]";

// ==========================================
// COMPANY REGISTRATION ACTION
// Original API preserved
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
// JOBSEEKER REGISTRATION ACTION
// Original API and upload logic preserved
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

    // Upload profile image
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

    if (
      !imageResponse.ok ||
      !imageResult.success ||
      !imageResult.imageUrl
    ) {
      console.error("Cloudinary upload failed:", imageResult);

      return {
        success: false,
        message:
          imageResult.message || "Profile image upload failed.",
      };
    }

    const profileImageUrl: string = imageResult.imageUrl;

    console.log("4. Cloudinary upload successful");

    // Prepare registration data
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

        registrationData.append(
          "skills",
          JSON.stringify(skills)
        );
      } else if (
        key === "projects" &&
        typeof value === "string"
      ) {
        const projects = value.trim()
          ? [{ description: value.trim() }]
          : [];

        registrationData.append(
          "projects",
          JSON.stringify(projects)
        );
      } else {
        registrationData.append(key, value);
      }
    }

    // Add uploaded image URL
    registrationData.append(
      "profileImage",
      profileImageUrl
    );

    // Register jobseeker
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

// ==========================================
// MAIN REGISTRATION PAGE
// ==========================================

export default function RegisterPage() {
  const [activeTab, setActiveTab] =
    useState<TabType>("company");

  const [resume, setResume] = useState<File | null>(null);
  const [profileImage, setProfileImage] =
    useState<File | null>(null);

  const [imagePreview, setImagePreview] =
    useState<string | null>(null);

  const resumeRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLInputElement>(null);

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

  // ==========================================
  // RESUME VALIDATION
  // ==========================================

  const handleResumeChange = (
    e: ChangeEvent<HTMLInputElement>
  ) => {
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

  // ==========================================
  // PROFILE IMAGE VALIDATION
  // ==========================================

  const handleImageChange = (
    e: ChangeEvent<HTMLInputElement>
  ) => {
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

  // ==========================================
  // DESIGN
  // ==========================================

  return (
    <main
      className="register-page relative min-h-screen w-full overflow-hidden bg-[#e9efff] p-3 sm:p-4 lg:p-5"
      style={{
        fontFamily: "Arial, Helvetica, sans-serif",
      }}
    >
      {/* BACKGROUND */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0"
        style={{
          background: `
            linear-gradient(137deg,
              transparent 0% 16%,
              rgba(255,255,255,.38) 16% 27%,
              transparent 27% 34%,
              rgba(255,255,255,.58) 34% 48%,
              transparent 48% 76%,
              rgba(218,208,255,.6) 76% 84%,
              transparent 84%),
            radial-gradient(ellipse at 3% 0%, #9dbaff, transparent 48%),
            radial-gradient(ellipse at 98% 100%, #658aff, transparent 42%),
            linear-gradient(125deg, #dbe6ff, #f8fcff 68%, #d9d8ff)
          `,
        }}
      />

      <div className="relative mx-auto grid min-h-[calc(100vh-24px)] w-full max-w-[1448px] grid-cols-1 items-start gap-[3px] lg:grid-cols-[842fr_602fr]">

        {/* =====================================
            LEFT BRANDING PANEL
        ====================================== */}

        <section
          aria-label="AI WorksForce introduction"
          className="relative hidden h-screen max-h-[calc(100vh-40px)] min-h-[650px] overflow-hidden rounded-[24px] bg-[#020b29] lg:sticky lg:top-5 lg:block"
        >
          <img
            src="https://res.cloudinary.com/fvsobjbv/image/upload/v1792221299/login-left-img.png"
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          />

          <div className="absolute inset-0 bg-gradient-to-r from-[#020b29]/95 via-[#020b29]/80 to-[#020b29]/10" />

          <div className="relative z-10 flex h-full flex-col px-7 py-9 xl:px-10 2xl:px-12">

            <Link href="/" className="mb-10 inline-flex w-fit items-center gap-2 text-sm font-bold text-white">
              <Sparkles className="text-cyan-300" size={22} />
              AI WorksForce
            </Link>

            <div className="max-w-[490px]">

              <div className="mb-5 inline-flex items-center rounded-full border border-white/10 bg-gradient-to-r from-blue-600/90 to-indigo-500/40 px-4 py-2 text-xs font-semibold text-white shadow-lg xl:text-sm">
                Welcome to AI WorksForce
              </div>

              <h1 className="text-[clamp(32px,3.5vw,48px)] font-bold leading-[1.12] tracking-[-0.035em] text-white">
                Build Your Future
                <br />
                with{" "}
                <span className="bg-gradient-to-r from-[#25c5ff] via-[#4387ff] to-[#9b4dff] bg-clip-text text-transparent">
                  AI WorksForce
                </span>
              </h1>

              <p className="mt-5 max-w-[430px] text-sm leading-7 text-blue-100/90 xl:text-base">
                Join our growing network of companies and
                talented professionals. Connect, collaborate
                and create opportunities.
              </p>

            </div>

            {/* FEATURES */}
            <div className="mt-10 flex flex-col gap-6">

              {[
                {
                  icon: UsersRound,
                  title: "Join Our Talent Network",
                  description:
                    "Connect with skilled professionals and businesses.",
                },
                {
                  icon: Settings,
                  title: "AI-Powered Opportunities",
                  description:
                    "Discover new opportunities in AI and technology.",
                },
                {
                  icon: ShieldCheck,
                  title: "Professional Profiles",
                  description:
                    "Showcase your skills, projects and expertise.",
                },
                {
                  icon: TrendingUp,
                  title: "Grow Together",
                  description:
                    "Build connections and grow your professional journey.",
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="flex items-center gap-4"
                  >
                    <div className="flex size-[48px] shrink-0 items-center justify-center rounded-xl border border-blue-400/15 bg-gradient-to-br from-blue-600/80 to-blue-900/80 shadow-lg">
                      <Icon
                        size={23}
                        className="text-cyan-300"
                      />
                    </div>

                    <div>
                      <h2 className="text-sm font-semibold text-white xl:text-base">
                        {item.title}
                      </h2>

                      <p className="mt-1 text-xs leading-5 text-blue-100/75 xl:text-sm">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}

            </div>

            <div className="mt-auto pt-8">
              <p className="text-xs text-blue-100/60">
                AI Agents. Human Experts. Managed Results.
              </p>
            </div>

          </div>
        </section>

        {/* =====================================
            RIGHT REGISTRATION PANEL
        ====================================== */}

        <section className="relative min-h-[calc(100vh-24px)] min-w-0 rounded-[25px] border border-[#d9e3ff] bg-white/[0.97] px-5 py-7 shadow-xl sm:px-8 lg:px-[7%] lg:py-9">

          <div className="mx-auto w-full max-w-[560px]">

            {/* BRAND LOGO */}
            <Link
              href="/"
              className="relative mb-5 block aspect-[460/92] w-full max-w-[340px] overflow-hidden"
            >
              <img
                src="/aiworksforce-logo.png"
                alt="AI WorksForce"
                draggable={false}
                className="absolute inset-0 h-full w-full object-contain object-left"
              />
            </Link>

            {/* HEADING */}
            <div className="mb-7">

              <h1 className="text-[28px] font-bold leading-tight tracking-[-0.8px] text-[#090d26] sm:text-[30px]">
                Create your account
              </h1>

              <p className="mt-2 text-[15px] leading-7 text-[#65729a]">
                Join AI WorksForce and get started today.
                Choose your registration type below.
              </p>

            </div>

            {/* REGISTRATION TABS */}
            <div className="mb-6 grid grid-cols-2 gap-3">

              <button
                type="button"
                onClick={() => setActiveTab("company")}
                className={`flex min-h-[52px] items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-bold transition-all ${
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
                onClick={() => setActiveTab("jobseeker")}
                className={`flex min-h-[52px] items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-bold transition-all ${
                  activeTab === "jobseeker"
                    ? "border-[#0876ed] bg-[#0876ed] text-white shadow-md shadow-blue-100"
                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50"
                }`}
              >
                <UserRound size={19} />
                Job Seeker
              </button>

            </div>

            <p className="mb-6 text-center text-xs text-slate-500">
              {activeTab === "company"
                ? "Register your company and share your project requirements."
                : "Create your professional profile and showcase your skills."}
            </p>

            {/* =====================================
                COMPANY REGISTRATION FORM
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

                {/* PROJECT REQUIREMENTS */}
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
                        className={`${inputClass} h-auto resize-none py-3`}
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
                        className={`${inputClass} h-auto resize-none py-3`}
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

                {/* COMPANY SUBMIT */}
                <button
                  type="submit"
                  disabled={isCompanyPending}
                  className="flex h-[52px] w-full items-center justify-center gap-3 rounded-[11px] bg-gradient-to-r from-[#0752ff] via-[#234dff] to-[#8538ff] text-[16px] font-semibold text-white shadow-[0_3px_7px_rgba(44,82,255,0.18)] transition hover:brightness-105 disabled:cursor-wait disabled:opacity-60"
                >
                  {isCompanyPending
                    ? "Submitting..."
                    : "Register as Company"}

                  {!isCompanyPending && (
                    <ArrowRight size={19} />
                  )}
                </button>

                {companyState.message && (
                  <p
                    role="status"
                    className={`text-sm ${
                      companyState.success
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {companyState.message}
                  </p>
                )}

              </form>
            )}

            {/* =====================================
                JOBSEEKER REGISTRATION FORM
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
                        JPG, PNG or WEBP. Maximum 5 MB.
                      </p>

                      <input
                        ref={imageRef}
                        type="file"
                        name="profileImage"
                        accept="image/jpeg,image/png,image/webp"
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

                  <p className="mt-1.5 text-xs text-slate-400">
                    Separate your skills using commas.
                  </p>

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
                    className={`${inputClass} h-auto resize-none py-3`}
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
                    className={`${inputClass} h-auto resize-none py-3`}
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

                {/* JOBSEEKER SUBMIT */}
                <button
                  type="submit"
                  disabled={isJobSeekerPending}
                  className="flex h-[52px] w-full items-center justify-center gap-3 rounded-[11px] bg-gradient-to-r from-[#0752ff] via-[#234dff] to-[#8538ff] text-[16px] font-semibold text-white shadow-[0_3px_7px_rgba(44,82,255,0.18)] transition hover:brightness-105 disabled:cursor-wait disabled:opacity-60"
                >
                  {isJobSeekerPending
                    ? "Submitting..."
                    : "Register as Job Seeker"}

                  {!isJobSeekerPending && (
                    <ArrowRight size={19} />
                  )}
                </button>

                {jobSeekerState.message && (
                  <p
                    role="status"
                    className={`text-sm ${
                      jobSeekerState.success
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {jobSeekerState.message}
                  </p>
                )}

              </form>
            )}

            {/* FOOTER */}
            <div className="mt-9 border-t border-[#e2e7f2] pt-6 text-center">

              <p className="text-sm text-[#5b6992]">
                Already have an account?{" "}

                <Link
                  href="/login"
                  className="font-semibold text-[#0751ff] hover:underline"
                >
                  Sign In
                </Link>
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 rounded-[15px] bg-[#f5f7ff] px-4 py-5 sm:grid-cols-3">

                {[
                  {
                    icon: ShieldCheck,
                    title: "Secure Registration",
                    description: "Your data is protected",
                  },
                  {
                    icon: LockKeyhole,
                    title: "Safe Platform",
                    description: "Secure account access",
                  },
                  {
                    icon: Zap,
                    title: "Easy Onboarding",
                    description: "Get started quickly",
                  },
                ].map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.title}
                      className="flex items-center gap-3 sm:flex-col sm:text-center"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#ebe8ff] text-[#6d42ff]">
                        <Icon size={20} />
                      </span>

                      <div>
                        <p className="text-xs font-semibold text-[#23315f]">
                          {item.title}
                        </p>

                        <p className="mt-1 text-[10px] text-[#66759c]">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}

              </div>

              <p className="mt-5 text-[11px] text-slate-400">
                © {new Date().getFullYear()} AI WorksForce. All rights reserved.
              </p>

            </div>

          </div>

        </section>

      </div>

    </main>
  );
}
