"use client";

import {
  useRef,
  useState,
  useActionState,
  useEffect,
  startTransition,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  Building2,
  UserRound,
  Upload,
  FileText,
  ImagePlus,
  BriefcaseBusiness,
  LockKeyhole,
  X,
  Sparkles,
  UsersRound,
  Settings,
  ChartNoAxesColumnIncreasing,
  ShieldCheck,
  Zap,
  TrendingUp,
  Plus,
} from "lucide-react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import Cropper, { type Area, type Point } from "react-easy-crop";

type TabType = "company" | "jobseeker";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#071744] outline-none transition placeholder:text-slate-400 focus:border-[#0876ed] focus:ring-4 focus:ring-blue-50";

const labelClass = "mb-1.5 block text-sm font-semibold text-[#071744]";

type RegistrationFieldError = {
  field: string;
  message: string;
};

type ActionState = {
  success: boolean;
  message: string;
  errors?: RegistrationFieldError[];
};

const initialState: ActionState = {
  success: false,
  message: "",
};

// ==========================================
// COMPANY REGISTRATION
// ==========================================

async function companyRegisterAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    const registrationData = new FormData();

    for (const [key, value] of formData.entries()) {
      registrationData.append(key, value);
    }

    // Hidden from UI, required by the API
    registrationData.set("contactPerson", "N/A");
    registrationData.set("projectTitle", "N/A");

    const response = await fetch("/api/register/company", {
      method: "POST",
      body: registrationData,
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      return {
        success: false,
        message: result.message || "Company registration failed.",
        errors: Array.isArray(result.errors) ? result.errors : [],
      };
    }

    const email = String(formData.get("email") || "").trim().toLowerCase();
    const password = String(formData.get("password") || "");

    const loginResult = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (!loginResult?.ok) {
      return {
        success: false,
        message:
          "Your company account was created, but automatic login failed. Please sign in from the login page.",
      };
    }

    window.location.assign("/client-dashboard/company");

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
    const profileImage = formData.get("profileImage");
    const resume = formData.get("resume");

    let profileImageUrl = "";

    // 1. OPTIONAL PROFILE IMAGE UPLOAD
    if (profileImage instanceof File && profileImage.size > 0) {
      const imageFormData = new FormData();
      imageFormData.append("file", profileImage);

      const imageResponse = await fetch("/api/upload/profile-image", {
        method: "POST",
        body: imageFormData,
      });

      const imageResult = await imageResponse.json();

      if (
        !imageResponse.ok ||
        !imageResult.success ||
        !imageResult.imageUrl
      ) {
        return {
          success: false,
          message: imageResult.message || "Profile image upload failed.",
        };
      }

      profileImageUrl = imageResult.imageUrl;
    }

    // 2. PREPARE REGISTRATION DATA
    const registrationData = new FormData();

    for (const [key, value] of formData.entries()) {
      if (key === "profileImage" || key === "resume") {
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

    if (profileImageUrl) {
      registrationData.append("profileImage", profileImageUrl);
    }

    if (resume instanceof File && resume.size > 0) {
      registrationData.append("resume", resume);
    }

    // 3. REGISTER JOBSEEKER
    const response = await fetch("/api/register/jobseeker", {
      method: "POST",
      body: registrationData,
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      return {
        success: false,
        message: result.message || "Jobseeker registration failed.",
        errors: Array.isArray(result.errors) ? result.errors : [],
      };
    }

    // 4. AUTOMATIC LOGIN
    const email = String(formData.get("email") || "")
      .trim()
      .toLowerCase();
    const password = String(formData.get("password") || "");

    const loginResult = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (!loginResult?.ok) {
      return {
        success: false,
        message:
          "Your account was created successfully, but automatic login failed. Please sign in from the login page.",
      };
    }

    // 5. REDIRECT TO JOBSEEKER DASHBOARD
    window.location.assign("/client-dashboard/jobseeker");

    return {
      success: true,
      message: result.message || "Jobseeker registered successfully!",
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
// STATUS MESSAGE
// ==========================================

function StatusMessage({ state }: { state: ActionState }) {
  if (!state.message) return null;

  return (
    <div
      role={state.success ? "status" : "alert"}
      aria-live="polite"
      className={`mb-3 max-h-40 overflow-y-auto rounded-xl border p-3 ${
        state.success
          ? "border-green-200 bg-green-50"
          : "border-red-200 bg-red-50"
      }`}
    >
      <p
        className={`text-sm font-semibold ${
          state.success ? "text-green-700" : "text-red-700"
        }`}
      >
        {state.message}
      </p>

      {!state.success && state.errors && state.errors.length > 0 && (
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {state.errors.map((error, index) => (
            <li key={`${error.field}-${index}`} className="text-sm text-red-600">
              <span className="font-semibold">{error.field}:</span>{" "}
              {error.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

async function getCroppedImage(imageSrc: string, pixelCrop: Area): Promise<Blob> {
  const image = new Image();
  image.src = imageSrc;
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error("Image could not be loaded."));
  });

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser does not support image cropping.");

  canvas.width = 800;
  canvas.height = 600; // 4:3, same shape as the candidate card
  context.fillStyle = "#ffffff"; // transparent PNGs would turn black in JPEG
  context.fillRect(0, 0, 800, 600);
  context.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    800,
    600
  );

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob
          ? resolve(blob)
          : reject(new Error("Could not create cropped image.")),
      "image/jpeg",
      0.9
    );
  });
}

export default function RegisterPage() {
  const [activeTab, setActiveTab] = useState<TabType>("company");
  const [resume, setResume] = useState<File | null>(null);
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [cropImage, setCropImage] = useState<string | null>(null);
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [showCropper, setShowCropper] = useState(false);
  const [isCropping, setIsCropping] = useState(false);

  const [references, setReferences] = useState([{ id: 0, name: "", phone: "" }]);
  const nextReferenceId = useRef(1);

  const addReference = () => {
    const id = nextReferenceId.current++;
    setReferences((current) => [...current, { id, name: "", phone: "" }]);
  };

  const removeReference = (id: number) => {
    setReferences((current) => current.filter((item) => item.id !== id));
  };

  const updateReference = (id: number, field: "name" | "phone", value: string) => {
    setReferences((current) =>
      current.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const [companyState, companyAction, isCompanyPending] = useActionState(
    companyRegisterAction,
    initialState
  );
  const [jobSeekerState, jobSeekerAction, isJobSeekerPending] = useActionState(
    jobSeekerRegisterAction,
    initialState
  );

  const companyFormRef = useRef<HTMLFormElement>(null);
  const jobSeekerFormRef = useRef<HTMLFormElement>(null);
  const resumeRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLInputElement>(null);

  const handleCompanySubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(() => {
      companyAction(formData);
    });
  };

  const handleJobSeekerSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (showCropper || isCropping) {
      alert("Please save or cancel your image crop before submitting.");
      return;
    }

    const formData = new FormData(e.currentTarget);
    if (profileImage) {
      formData.set("profileImage", profileImage);
    } else {
      formData.delete("profileImage");
    }

    const filledReferences = references
      .map(({ name, phone }) => ({ name: name.trim(), phone: phone.trim() }))
      .filter((item) => item.name || item.phone);
    formData.set("references", JSON.stringify(filledReferences));

    startTransition(() => {
      jobSeekerAction(formData);
    });
  };

  useEffect(() => {
    if (companyState.success) {
      companyFormRef.current?.reset();
    }
  }, [companyState]);

  useEffect(() => {
    if (jobSeekerState.success) {
      jobSeekerFormRef.current?.reset();
      setResume(null);
      setProfileImage(null);
      setImagePreview(null);
      setReferences([{ id: 0, name: "", phone: "" }]);
    }
  }, [jobSeekerState]);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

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

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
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

    if (cropImage) URL.revokeObjectURL(cropImage);
    const imageUrl = URL.createObjectURL(file);
    setCropImage(imageUrl);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
    setShowCropper(true);
  };

  const handleCropComplete = (_area: Area, croppedPixels: Area) => {
    setCroppedAreaPixels(croppedPixels);
  };

  const handleSaveCrop = async () => {
    if (!cropImage || !croppedAreaPixels || isCropping) return;
    setIsCropping(true);

    try {
      const croppedBlob = await getCroppedImage(cropImage, croppedAreaPixels);
      const croppedFile = new File([croppedBlob], "profile-image.jpg", {
        type: "image/jpeg",
        lastModified: Date.now(),
      });

      setProfileImage(croppedFile);
      setImagePreview(URL.createObjectURL(croppedFile));
      URL.revokeObjectURL(cropImage);
      setCropImage(null);
      setCroppedAreaPixels(null);
      setShowCropper(false);
      if (imageRef.current) imageRef.current.value = "";
    } catch (error) {
      console.error("PROFILE IMAGE CROP ERROR:", error);
      alert("Unable to crop this image. Please try another image.");
    } finally {
      setIsCropping(false);
    }
  };

  const handleCancelCrop = () => {
    if (cropImage) URL.revokeObjectURL(cropImage);
    setCropImage(null);
    setCroppedAreaPixels(null);
    setShowCropper(false);
    if (imageRef.current) imageRef.current.value = "";
  };

  const switchTab = (tab: TabType) => setActiveTab(tab);

  const [featureSlideIndex, setFeatureSlideIndex] = useState(0);
  const [featureSlideTransition, setFeatureSlideTransition] = useState(true);
  const [isFeatureAnimating, setIsFeatureAnimating] = useState(false);

  useEffect(() => {
    if (isFeatureAnimating) return;

    const timeoutId = window.setTimeout(() => {
      setIsFeatureAnimating(true);
      setFeatureSlideIndex((currentIndex) =>
        currentIndex >= 2 ? 3 : currentIndex + 1
      );
    }, 4000);

    return () => window.clearTimeout(timeoutId);
  }, [featureSlideIndex, isFeatureAnimating]);

  useEffect(() => {
    if (featureSlideTransition) return;

    const transitionTimeoutId = window.setTimeout(() => {
      setFeatureSlideTransition(true);
    }, 50);

    return () => window.clearTimeout(transitionTimeoutId);
  }, [featureSlideTransition]);

  const handleFeatureTransitionEnd = () => {
    if (!isFeatureAnimating) return;

    if (featureSlideIndex === 3) {
      setFeatureSlideTransition(false);
      setFeatureSlideIndex(0);
    }

    setIsFeatureAnimating(false);
  };

  const goToFeatureSlide = (targetIndex: number) => {
    const currentVisibleIndex = featureSlideIndex % 3;

    if (targetIndex === currentVisibleIndex) {
      if (featureSlideIndex === 3 && targetIndex === 0) {
        setFeatureSlideTransition(false);
        setFeatureSlideIndex(0);
        setIsFeatureAnimating(false);
      }
      return;
    }

    setFeatureSlideTransition(true);
    setIsFeatureAnimating(true);
    setFeatureSlideIndex(targetIndex);
  };

  const featureSlides = [
    [
      {
        title: "AI Agents",
        description: "Capture leads and follow up 24/7",
        icon: <UsersRound className="size-5 text-cyan-300" fill="currentColor" />,
        iconBoxClass:
          "border border-blue-400/15 bg-gradient-to-br from-blue-600/80 to-blue-900/80 shadow-lg shadow-blue-950/30",
      },
      {
        title: "AI Automation",
        description: "Automate repetitive tasks and workflows",
        icon: <Settings className="size-5 text-white" strokeWidth={3} />,
        iconBoxClass:
          "border border-violet-400/15 bg-gradient-to-br from-indigo-600 to-violet-800 shadow-lg shadow-indigo-950/30",
      },
      {
        title: "AI Customer Operations",
        description: "Improve customer support and service",
        icon: <ShieldCheck className="size-5 text-cyan-300" />,
        iconBoxClass:
          "border border-blue-400/15 bg-gradient-to-br from-blue-600/80 to-blue-900/80 shadow-lg shadow-blue-950/30",
      },
    ],
    [
      {
        title: "AI Sales & Outreach",
        description: "Engage prospects and follow up efficiently",
        icon: <TrendingUp className="size-5 text-cyan-300" />,
        iconBoxClass:
          "border border-blue-400/15 bg-gradient-to-br from-blue-600/80 to-blue-900/80 shadow-lg shadow-blue-950/30",
      },
      {
        title: "AI Lead Generation",
        description: "Discover and qualify potential customers",
        icon: <Sparkles className="size-5 text-white" />,
        iconBoxClass:
          "border border-violet-400/15 bg-gradient-to-br from-indigo-600 to-violet-800 shadow-lg shadow-indigo-950/30",
      },
      {
        title: "AI CRM Automation",
        description: "Streamline customer data and sales workflows",
        icon: <Settings className="size-5 text-cyan-300" />,
        iconBoxClass:
          "border border-blue-400/15 bg-gradient-to-br from-blue-600/80 to-blue-900/80 shadow-lg shadow-blue-950/30",
      },
    ],
    [
      {
        title: "AI Data & Research",
        description: "Turn business data into useful insights",
        icon: <ChartNoAxesColumnIncreasing className="size-5 text-cyan-300" />,
        iconBoxClass:
          "border border-blue-400/15 bg-gradient-to-br from-blue-600/80 to-blue-900/80 shadow-lg shadow-blue-950/30",
      },
      {
        title: "AI Digital Marketing",
        description: "Scale marketing tasks and campaigns",
        icon: <Zap className="size-5 text-white" />,
        iconBoxClass:
          "border border-violet-400/15 bg-gradient-to-br from-indigo-600 to-violet-800 shadow-lg shadow-indigo-950/30",
      },
      {
        title: "AI Business Intelligence",
        description: "Make smarter, data-driven decisions",
        icon: <TrendingUp className="size-5 text-cyan-300" />,
        iconBoxClass:
          "border border-blue-400/15 bg-gradient-to-br from-blue-600/80 to-blue-900/80 shadow-lg shadow-blue-950/30",
      },
    ],
  ];

  const tabButtonClass = (tab: TabType) =>
    `flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition-all ${
      activeTab === tab
        ? "border-[#0876ed] bg-[#0876ed] text-white shadow-md shadow-blue-100"
        : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50"
    }`;

  return (
    <main
      className="grid h-dvh w-full grid-cols-1 overflow-hidden bg-white lg:grid-cols-[minmax(440px,40%)_1fr]"
      style={{ fontFamily: "Arial, Helvetica, sans-serif" }}
    >
      {/* =====================================
          LEFT: FIXED BRAND PANEL
      ====================================== */}
      <section
        aria-label="AI WorksForce — AI agents, automation, and business results"
        className="relative hidden h-full w-full overflow-hidden bg-[#020b29] lg:block"
      >
        <img
          src="https://res.cloudinary.com/fvsobjbv/image/upload/v1792221299/login-left-img.png"
          alt="login-left-img"
          aria-hidden="true"
          draggable={false}
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-center"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#020b29]/95 via-[#020b29]/80 to-[#020b29]/10"
        />

        <div className="relative z-10 flex h-full flex-col px-7 py-8 xl:px-10 2xl:px-12">
          <div className="max-w-[490px] shrink-0">
            <div className="mb-5 inline-flex items-center rounded-full border border-white/10 bg-gradient-to-r from-blue-600/90 to-indigo-500/40 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-blue-950/20 xl:text-sm">
              Welcome to AI WorksForce
            </div>

            <h1 className="text-[clamp(30px,3.5vw,48px)] font-bold leading-[1.12] tracking-[-0.035em] text-white">
              Your AI Workforce
              <br />
              for{" "}
              <span className="bg-gradient-to-r from-[#25c5ff] via-[#4387ff] to-[#9b4dff] bg-clip-text text-transparent">
                Real Business
                <br />
                Results
              </span>
            </h1>

            <p className="mt-5 max-w-[430px] text-sm leading-7 text-blue-100/90 xl:text-base">
              Automate. Operate. Scale. All in one platform with AI Agents,
              automation and human expertise.
            </p>
          </div>

          <div
            className="mt-7 max-w-[430px] overflow-hidden xl:mt-8"
            aria-label="AI WorksForce features"
          >
            <div aria-live="polite" className="overflow-hidden">
              <div
                className="flex w-[400%]"
                style={{
                  transform: `translateX(-${featureSlideIndex * 25}%)`,
                  transition: featureSlideTransition
                    ? "transform 700ms cubic-bezier(0.22, 1, 0.36, 1)"
                    : "none",
                }}
                onTransitionEnd={handleFeatureTransitionEnd}
              >
                {[...featureSlides, ...featureSlides.slice(0, 1)].map(
                  (slide, slideIndex) => (
                    <div
                      key={`feature-slide-${slideIndex}`}
                      className="flex w-1/4 shrink-0 flex-col gap-4 xl:gap-5"
                    >
                      {slide.map((feature) => (
                        <div key={feature.title} className="flex items-center gap-4">
                          <div
                            className={`flex size-[48px] shrink-0 items-center justify-center rounded-xl ${feature.iconBoxClass}`}
                          >
                            {feature.icon}
                          </div>

                          <div>
                            <h2 className="text-sm font-medium text-white xl:text-base">
                              {feature.title}
                            </h2>
                            <p className="mt-1 text-xs leading-5 text-blue-100/85 xl:text-sm">
                              {feature.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                )}
              </div>
            </div>
          </div>

          <div className="mt-auto flex items-center gap-1.5 pt-5">
            {["AI Operations", "AI Sales & Growth", "AI Insights & Marketing"].map(
              (featureTitle, index) => {
                const isActive = featureSlideIndex % 3 === index;

                return (
                  <button
                    key={featureTitle}
                    type="button"
                    aria-label={`Show feature ${index + 1}: ${featureTitle}`}
                    aria-pressed={isActive}
                    onClick={() => goToFeatureSlide(index)}
                    className={`${
                      isActive
                        ? "h-1.5 w-9 rounded-full bg-sky-400"
                        : "h-1.5 w-7 rounded-full bg-slate-400/50"
                    } cursor-pointer border-0 p-0 transition-all duration-500`}
                  />
                );
              }
            )}
          </div>
        </div>
      </section>

      {/* =====================================
          RIGHT: SCROLLABLE REGISTRATION PANEL
      ====================================== */}
      <section
        aria-labelledby="register-title"
        className="h-full min-w-0 overflow-y-auto overscroll-contain bg-white"
      >
        <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col">
          {/* Top Brand + Sign In Row */}
          <div className="px-5 pb-3 pt-5 sm:px-8 lg:px-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                href="/"
                className="relative block aspect-[460/92] w-64 shrink-0 overflow-hidden sm:w-[390px]"
              >
                <img
                  src="/aiworksforce-logo.png"
                  alt="AI WorksForce"
                  draggable={false}
                  className="absolute inset-0 h-full w-full select-none object-contain object-left"
                />
              </Link>

              <p className="text-xs text-slate-500 sm:text-sm">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-bold text-[#0876ed] hover:underline"
                >
                  Sign In
                </Link>
              </p>
            </div>

            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
              <h1
                id="register-title"
                className="text-2xl font-bold leading-tight tracking-[-0.6px] text-[#090d26] sm:text-[28px]"
              >
                Create your account
              </h1>
              <p className="text-xs text-[#65729a] sm:text-sm">
                Join AI WorksForce and get started today.
              </p>
            </div>
          </div>

          {/* TABS */}
          <div className="border-b border-slate-100 px-5 pt-1 sm:px-8 lg:px-10">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => switchTab("company")}
                className={tabButtonClass("company")}
              >
                <Building2 size={18} />
                Company
              </button>

              <button
                type="button"
                onClick={() => switchTab("jobseeker")}
                className={tabButtonClass("jobseeker")}
              >
                <UserRound size={18} />
                Candidate
              </button>
            </div>

            <p className="py-2.5 text-center text-xs text-slate-500">
              {activeTab === "company"
                ? "Register your company and share your project requirements."
                : "Create your professional profile and showcase your skills."}
            </p>
          </div>

          {/* =====================================
              COMPANY REGISTRATION
          ====================================== */}
          <form
            ref={companyFormRef}
            onSubmit={handleCompanySubmit}
            className={activeTab === "company" ? "flex flex-1 flex-col" : "hidden"}
          >
            <div className="flex flex-1 flex-col justify-between gap-6 px-5 py-6 sm:px-8 lg:px-10">
              {/* Company Core Info (2x2 Grid) */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Company Name *</label>
                  <input
                    required
                    name="companyName"
                    placeholder="Enter company name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Business Email *</label>
                  <input
                    required
                    type="email"
                    name="email"
                    placeholder="company@example.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Phone Number *</label>
                  <input
                    required
                    type="tel"
                    name="phone"
                    placeholder="+91 00000 00000"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Create Password *</label>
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
              </div>

              {/* Project Requirements (Full Width to Fill Space Comfortably) */}
              <div className="flex flex-1 flex-col border-t border-slate-100 pt-5">
                <div className="mb-4 flex items-center gap-2">
                  <BriefcaseBusiness size={19} className="text-[#0876ed]" />
                  <h3 className="font-bold text-[#071744]">Project Requirements</h3>
                </div>

                <div className="flex flex-1 flex-col gap-4">
                  <div className="flex flex-1 flex-col">
                    <label className={labelClass}>Project Details</label>
                    <textarea
                     
                      name="projectDescription"
                      rows={5}
                      placeholder="Describe your project, objectives and requirements..."
                      className={`${inputClass} min-h-[120px] flex-1 resize-none`}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Expert Skills </label>
                    <textarea
                     
                      name="expertSkillsRequired"
                      rows={4}
                      placeholder="e.g. React, Next.js, Python, AI/ML, Node.js..."
                      className={`${inputClass} min-h-[100px] resize-none`}
                    />
                    <p className="mt-1.5 text-xs text-slate-400">
                      Mention the technical skills and expertise needed for your project.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* STICKY SUBMIT BAR */}
            <div className="sticky bottom-0 z-20 border-t border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-8 lg:px-10">
              <StatusMessage state={companyState} />
              <button
                type="submit"
                disabled={isCompanyPending}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0876ed] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#0663c9] disabled:opacity-60"
              >
                {isCompanyPending ? "Submitting..." : "Register as Company"}
              </button>
              <p className="mt-2.5 text-center text-[11px] text-slate-400">
                © {new Date().getFullYear()} AI WorksForce. All rights reserved.
              </p>
            </div>
          </form>

          {/* =====================================
              CANDIDATE REGISTRATION
          ====================================== */}
          <form
            ref={jobSeekerFormRef}
            onSubmit={handleJobSeekerSubmit}
            className={activeTab === "jobseeker" ? "flex flex-1 flex-col" : "hidden"}
          >
            <div className="grid flex-1 gap-4 px-5 py-6 sm:grid-cols-2 sm:px-8 lg:px-10">
              {/* PROFILE IMAGE (Full Row Expanded Area) */}
              <div className="sm:col-span-2">
                <label className={labelClass}>Profile Image</label>

                <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-blue-200 bg-[#f7fbff] p-5 sm:flex-row">
                  <div className="flex aspect-[4/3] w-32 shrink-0 items-center justify-center overflow-hidden rounded-xl border-4 border-white bg-blue-100 shadow-sm">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Profile preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserRound size={32} className="text-[#0876ed]" />
                    )}
                  </div>

                  <div className="text-center sm:text-left">
                    <p className="text-sm font-bold text-[#071744]">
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

                    <div className="mt-3 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                      <button
                        type="button"
                        onClick={() => imageRef.current?.click()}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#0876ed] bg-white px-4 py-2 text-xs font-bold text-[#0876ed] transition hover:bg-blue-50"
                      >
                        <ImagePlus size={15} />
                        {profileImage ? "Change Image" : "Choose Image"}
                      </button>

                      {profileImage && (
                        <span className="max-w-[220px] truncate text-xs font-medium text-green-600">
                          {profileImage.name}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* FULL NAME & EMAIL */}
              <div>
                <label className={labelClass}>Full Name *</label>
                <input
                  required
                  name="fullName"
                  placeholder="Enter your full name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Email Address *</label>
                <input
                  required
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>

              {/* PHONE & QUALIFICATION */}
              <div>
                <label className={labelClass}>Phone Number *</label>
                <input
                  required
                  type="tel"
                  name="phone"
                  placeholder="+91 00000 00000"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Qualification</label>
                <input
                  name="qualification"
                  placeholder="e.g. BCA, MCA, B.Tech"
                  className={inputClass}
                />
              </div>

              {/* PASSWORD & TECHNICAL SKILLS */}
              <div>
                <label className={labelClass}>Create Password *</label>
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

              <div>
                <label className={labelClass}>Technical Skills</label>
                <input
                  name="skills"
                  placeholder="e.g. React, Python, JavaScript, AI/ML"
                  className={inputClass}
                />
              </div>

              {/* PROJECTS */}
              <div className="sm:col-span-2">
                <label className={labelClass}>Projects</label>
                <textarea
                  name="projects"
                  rows={3}
                  placeholder="Describe your projects, technologies used and your contributions..."
                  className={`${inputClass} resize-none`}
                />
              </div>

              {/* RESUME UPLOAD (Original Position, Full Row Expanded Area) */}
              <div className="sm:col-span-2">
                <label className={labelClass}>Upload Resume</label>

                <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-blue-200 bg-[#f7fbff] p-5 sm:flex-row">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-[#0876ed]">
                    <Upload size={26} />
                  </div>

                  <div className="min-w-0 flex-1 text-center sm:text-left">
                    <p className="text-sm font-bold text-[#071744]">
                      {resume ? "Resume attached" : "Upload your resume"}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      PDF, DOC or DOCX
                    </p>

                    <input
                      ref={resumeRef}
                      type="file"
                      name="resume"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={handleResumeChange}
                      className="hidden"
                    />

                    <div className="mt-3 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                      <button
                        type="button"
                        onClick={() => resumeRef.current?.click()}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#0876ed] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0663c9]"
                      >
                        <Upload size={15} />
                        Browse Files
                      </button>

                      {resume && (
                        <div className="inline-flex max-w-[260px] items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-1.5">
                          <FileText size={16} className="shrink-0 text-green-600" />
                          <span className="truncate text-xs font-semibold text-green-700">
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
                            className="text-green-700 hover:text-red-600"
                            aria-label="Remove resume"
                          >
                            <X size={15} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* DESCRIPTION */}
              <div className="sm:col-span-2">
                <label className={labelClass}>About Yourself / Description</label>
                <textarea
                  name="description"
                  rows={4}
                  placeholder="Tell us about yourself, your experience, interests and career goals..."
                  className={`${inputClass} resize-none`}
                />
              </div>

              {/* REFERENCE ID */}
              <div className="border-t border-slate-100 pt-5 sm:col-span-2">
                <div className="mb-4 flex items-center gap-2">
                  <UsersRound size={19} className="text-[#0876ed]" />
                  <h3 className="font-bold text-[#071744]">Reference ID</h3>
                </div>

                <div className="flex flex-col gap-4">
                  {references.map((reference, index) => (
                    <div
                      key={reference.id}
                      className="grid grid-cols-[1fr_auto] items-end gap-4 sm:grid-cols-[1fr_1fr_auto]"
                    >
                      <div className="col-span-2 sm:col-span-1">
                        <label htmlFor={`reference-name-${reference.id}`} className={labelClass}>
                          Name
                        </label>
                        <input
                          id={`reference-name-${reference.id}`}
                          value={reference.name}
                          required={Boolean(reference.phone)}
                          onChange={(e) => updateReference(reference.id, "name", e.target.value)}
                          placeholder="Enter reference name"
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label htmlFor={`reference-phone-${reference.id}`} className={labelClass}>
                          Phone Number
                        </label>
                        <input
                          id={`reference-phone-${reference.id}`}
                          type="tel"
                          value={reference.phone}
                          required={Boolean(reference.name)}
                          onChange={(e) => updateReference(reference.id, "phone", e.target.value)}
                          placeholder="+91 00000 00000"
                          className={inputClass}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          index === 0 ? addReference() : removeReference(reference.id)
                        }
                        aria-label={index === 0 ? "Add another reference" : "Remove reference"}
                        className="flex size-[46px] items-center justify-center rounded-xl border border-[#0876ed] text-[#0876ed] transition hover:bg-blue-50"
                      >
                        {index === 0 ? <Plus size={18} /> : <X size={18} />}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* STICKY SUBMIT BAR */}
            <div className="sticky bottom-0 z-20 border-t border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-8 lg:px-10">
              <StatusMessage state={jobSeekerState} />
              <button
                type="submit"
                disabled={isJobSeekerPending}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0876ed] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#0663c9] disabled:opacity-60"
              >
                {isJobSeekerPending ? "Submitting..." : "Register as Job Seeker"}
              </button>
              <p className="mt-2.5 text-center text-[11px] text-slate-400">
                © {new Date().getFullYear()} AI WorksForce. All rights reserved.
              </p>
            </div>
          </form>
        </div>
      </section>

      {/* PROFILE IMAGE CROPPER */}
      {showCropper && cropImage && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-crop-title"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-4 shadow-2xl sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 id="profile-crop-title" className="text-lg font-bold text-[#071744]">
                  Crop Your Profile Picture
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Move the image and adjust the zoom to fit your profile.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCancelCrop}
                disabled={isCropping}
                aria-label="Close image cropper"
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <div className="relative h-[300px] w-full overflow-hidden rounded-xl bg-slate-950 sm:h-[360px]">
              <Cropper
                image={cropImage}
                crop={crop}
                zoom={zoom}
                aspect={4 / 3}
                cropShape="rect"
                showGrid
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={handleCropComplete}
                minZoom={1}
                maxZoom={3}
              />
            </div>

            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <label htmlFor="profile-image-zoom" className="text-sm font-semibold text-[#071744]">
                  Zoom
                </label>
                <span className="text-xs font-medium text-slate-500">{zoom.toFixed(1)}x</span>
              </div>
              <input
                id="profile-image-zoom"
                type="range"
                min={1}
                max={3}
                step={0.1}
                value={zoom}
                onChange={(event) => setZoom(Number(event.target.value))}
                className="w-full cursor-pointer accent-[#0876ed]"
              />
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={handleCancelCrop}
                disabled={isCropping}
                className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveCrop}
                disabled={!croppedAreaPixels || isCropping}
                className="flex-1 rounded-xl bg-[#0876ed] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#0663c9] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isCropping ? "Cropping..." : "Save Crop"}
              </button>
            </div>

            <p className="mt-3 text-center text-[11px] text-slate-400">
              Your cropped profile image will be saved exactly as shown inside the box.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}