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
  Building2, UserRound, Upload, FileText, ImagePlus, BriefcaseBusiness,
  ChevronDown, LockKeyhole, X,
  Sparkles, UsersRound, Settings, ChartNoAxesColumnIncreasing,
  ShieldCheck, Zap, TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import Cropper, { type Area, type Point } from "react-easy-crop";

type TabType = "company" | "jobseeker";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#071744] outline-none transition placeholder:text-slate-400 focus:border-[#0876ed] focus:ring-4 focus:ring-blue-50";

const labelClass = "mb-1 block text-xs font-semibold text-[#071744] sm:text-sm";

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

    // These fields are hidden from the registration UI, but required by the API.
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

    // -----------------------------------------
    // 1. OPTIONAL PROFILE IMAGE UPLOAD
    // -----------------------------------------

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

    // -----------------------------------------
    // 2. PREPARE REGISTRATION DATA
    // -----------------------------------------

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

    // -----------------------------------------
    // 3. REGISTER JOBSEEKER
    // -----------------------------------------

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

    // -----------------------------------------
    // 4. AUTOMATIC LOGIN
    // -----------------------------------------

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

    // -----------------------------------------
    // 5. REDIRECT TO JOBSEEKER DASHBOARD
    // -----------------------------------------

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
// STATUS MESSAGE (shown above the sticky submit button)
// ==========================================

function StatusMessage({ state }: { state: ActionState }) {
  if (!state.message) return null;

  return (
    <div
      role={state.success ? "status" : "alert"}
      aria-live="polite"
      className={`mb-2.5 max-h-32 overflow-y-auto rounded-xl border p-2.5 ${
        state.success
          ? "border-green-200 bg-green-50"
          : "border-red-200 bg-red-50"
      }`}
    >
      <p
        className={`text-xs font-semibold sm:text-sm ${
          state.success ? "text-green-700" : "text-red-700"
        }`}
      >
        {state.message}
      </p>

      {!state.success && state.errors && state.errors.length > 0 && (
        <ul className="mt-1.5 list-disc space-y-0.5 pl-5">
          {state.errors.map((error, index) => (
            <li key={`${error.field}-${index}`} className="text-xs text-red-600">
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

  canvas.width = 500;
  canvas.height = 500;
  context.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    500,
    500
  );

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Could not create cropped image.")),
      "image/jpeg",
      0.9
    );
  });
}

// Focuses and smoothly scrolls the first empty/invalid required field into view.
function focusFirstInvalidField(form: HTMLFormElement): boolean {
  if (form.checkValidity()) return true;

  const firstInvalid = form.querySelector<HTMLElement>(":invalid");
  if (firstInvalid) {
    firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
    firstInvalid.focus({ preventScroll: true });

    window.setTimeout(() => {
      if (
        firstInvalid instanceof HTMLInputElement ||
        firstInvalid instanceof HTMLTextAreaElement ||
        firstInvalid instanceof HTMLSelectElement
      ) {
        firstInvalid.reportValidity();
      }
    }, 250);
  }

  return false;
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
    if (!focusFirstInvalidField(e.currentTarget)) return;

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

    if (!focusFirstInvalidField(e.currentTarget)) return;

    const formData = new FormData(e.currentTarget);
    if (profileImage) {
      formData.set("profileImage", profileImage);
    } else {
      formData.delete("profileImage");
    }

    startTransition(() => {
      jobSeekerAction(formData);
    });
  };

  // Clear company form on success, or focus first errored field on API validation failure.
  useEffect(() => {
    if (companyState.success) {
      companyFormRef.current?.reset();
      return;
    }

    const firstField = companyState.errors?.[0]?.field;
    if (firstField && companyFormRef.current) {
      const target = companyFormRef.current.querySelector<HTMLElement>(
        `[name="${CSS.escape(firstField)}"]`
      );
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        target.focus({ preventScroll: true });
      }
    }
  }, [companyState]);

  // Clear job seeker form on success, or focus first errored field on API validation failure.
  useEffect(() => {
    if (jobSeekerState.success) {
      jobSeekerFormRef.current?.reset();
      setResume(null);
      setProfileImage(null);
      setImagePreview(null);
      return;
    }

    const firstField = jobSeekerState.errors?.[0]?.field;
    if (firstField && jobSeekerFormRef.current) {
      const target = jobSeekerFormRef.current.querySelector<HTMLElement>(
        `[name="${CSS.escape(firstField)}"]`
      );
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "center" });
        target.focus({ preventScroll: true });
      }
    }
  }, [jobSeekerState]);

  // Release the blob URL of the previous image preview.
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
    `flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-bold transition-all ${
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
          LEFT: FIXED BRAND PANEL (never scrolls)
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
          RIGHT: COMPACT REGISTRATION PANEL
      ====================================== */}
      <section
        aria-labelledby="register-title"
        className="h-full min-w-0 overflow-y-auto overscroll-contain bg-white"
      >
        <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col">
          {/* Compact Brand & Heading */}
          <div className="px-5 pb-2 pt-3.5 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link
                href="/"
                className="relative block h-9 w-[210px] overflow-hidden sm:h-10 sm:w-[235px]"
              >
                <img
                  src="/aiworksforce-logo.png"
                  alt="AI WorksForce"
                  draggable={false}
                  className="absolute inset-0 h-full w-full select-none object-contain object-left"
                />
              </Link>
              <p className="text-xs text-slate-500">
                Already have an account?{" "}
                <Link href="/login" className="font-bold text-[#0876ed] hover:underline">
                  Sign In
                </Link>
              </p>
            </div>

            <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5">
              <h1
                id="register-title"
                className="text-xl font-bold leading-tight tracking-[-0.5px] text-[#090d26] sm:text-2xl"
              >
                Create your account
              </h1>
              <p className="text-xs text-[#65729a] sm:text-sm">
                Join AI WorksForce and get started today.
              </p>
            </div>
          </div>

          {/* TABS */}
          <div className="border-b border-slate-100 px-5 pt-1 sm:px-8">
            <div className="grid grid-cols-2 gap-2.5">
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

            <p className="py-2 text-center text-xs text-slate-500">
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
            noValidate
            onSubmit={handleCompanySubmit}
            className={activeTab === "company" ? "flex flex-1 flex-col" : "hidden"}
          >
            <div className="flex-1 space-y-3.5 px-5 py-3.5 sm:px-8">
              {/* COMPANY & ACCOUNT DETAILS (2x2 Grid) */}
              <div className="grid gap-3.5 sm:grid-cols-2">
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
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      required
                      type="password"
                      name="password"
                      minLength={8}
                      placeholder="Minimum 8 characters"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>
              </div>

              {/* PROJECT DETAILS (Side-by-side 2-Column Grid) */}
              <div className="border-t border-slate-100 pt-3">
                <div className="mb-2 flex items-center gap-2">
                  <BriefcaseBusiness size={17} className="text-[#0876ed]" />
                  <h3 className="text-sm font-bold text-[#071744]">Project Requirements</h3>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Project Details *</label>
                    <textarea
                      required
                      name="projectDescription"
                      rows={3}
                      placeholder="Describe your project, objectives and requirements..."
                      className={`${inputClass} resize-none`}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Expert Skills Required *</label>
                    <textarea
                      required
                      name="expertSkillsRequired"
                      rows={3}
                      placeholder="e.g. React, Next.js, Python, AI/ML, Node.js..."
                      className={`${inputClass} resize-none`}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* STICKY SUBMIT BAR */}
            <div className="sticky bottom-0 z-20 border-t border-slate-100 bg-white/95 px-5 py-3 backdrop-blur sm:px-8">
              <StatusMessage state={companyState} />
              <button
                type="submit"
                disabled={isCompanyPending}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0876ed] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0663c9] disabled:opacity-60"
              >
                {isCompanyPending ? "Submitting..." : "Register as Company"}
              </button>
            </div>
          </form>

          {/* =====================================
              JOB SEEKER REGISTRATION
          ====================================== */}
          <form
            ref={jobSeekerFormRef}
            noValidate
            onSubmit={handleJobSeekerSubmit}
            className={activeTab === "jobseeker" ? "flex flex-1 flex-col" : "hidden"}
          >
            <div className="flex-1 space-y-3.5 px-5 py-3.5 sm:px-8">
              <div className="grid gap-3.5 sm:grid-cols-2">
                {/* PROFILE IMAGE (Compact Grid Cell) */}
                <div>
                  <label className={labelClass}>Profile Image *</label>
                  <div className="flex h-[42px] items-center justify-between gap-2 rounded-xl border border-dashed border-blue-200 bg-[#f7fbff] px-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-full border border-blue-200 bg-blue-100">
                        {imagePreview ? (
                          <img
                            src={imagePreview}
                            alt="Profile preview"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <UserRound size={15} className="text-[#0876ed]" />
                        )}
                      </div>
                      <span className="truncate text-xs font-medium text-[#071744]">
                        {profileImage ? profileImage.name : "JPG, PNG, WEBP (Max 5MB)"}
                      </span>
                    </div>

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
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#0876ed] bg-white px-2.5 py-1 text-xs font-bold text-[#0876ed] transition hover:bg-blue-50"
                    >
                      <ImagePlus size={13} />
                      {profileImage ? "Change" : "Upload"}
                    </button>
                  </div>
                </div>

                {/* FULL NAME */}
                <div>
                  <label className={labelClass}>Full Name *</label>
                  <input
                    required
                    name="fullName"
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </div>

                {/* EMAIL */}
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

                {/* PHONE */}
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

                {/* QUALIFICATION */}
                <div>
                  <label className={labelClass}>Qualification *</label>
                  <input
                    required
                    name="qualification"
                    placeholder="e.g. BCA, MCA, B.Tech"
                    className={inputClass}
                  />
                </div>

                {/* KNOWLEDGE LEVEL */}
                <div>
                  <label className={labelClass}>Knowledge Level *</label>
                  <div className="relative">
                    <select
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
                      size={16}
                      className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </div>
                </div>

                {/* SKILLS */}
                <div>
                  <label className={labelClass}>Technical Skills *</label>
                  <input
                    name="skills"
                    placeholder="e.g. React, Python, JavaScript, AI/ML"
                    className={inputClass}
                  />
                </div>

                {/* RESUME UPLOAD (Compact Grid Cell) */}
                <div>
                  <label className={labelClass}>Upload Resume *</label>
                  <div className="flex h-[42px] items-center justify-between gap-2 rounded-xl border border-dashed border-blue-200 bg-[#f7fbff] px-3">
                    <input
                      ref={resumeRef}
                      type="file"
                      name="resume"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={handleResumeChange}
                      className="hidden"
                    />

                    <div className="flex min-w-0 items-center gap-2">
                      <FileText
                        size={16}
                        className={`shrink-0 ${resume ? "text-green-600" : "text-[#0876ed]"}`}
                      />
                      <span
                        className={`truncate text-xs font-medium ${
                          resume ? "text-green-700" : "text-slate-500"
                        }`}
                      >
                        {resume ? resume.name : "PDF, DOC or DOCX"}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      {resume && (
                        <button
                          type="button"
                          onClick={() => {
                            setResume(null);
                            if (resumeRef.current) {
                              resumeRef.current.value = "";
                            }
                          }}
                          className="rounded p-1 text-slate-500 hover:bg-red-50 hover:text-red-600"
                          aria-label="Remove resume"
                        >
                          <X size={14} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => resumeRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0876ed] px-2.5 py-1 text-xs font-bold text-white transition hover:bg-[#0663c9]"
                      >
                        <Upload size={12} />
                        {resume ? "Change" : "Browse"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* PROJECTS */}
                <div>
                  <label className={labelClass}>Projects *</label>
                  <textarea
                    name="projects"
                    rows={2}
                    placeholder="Describe your projects, technologies used and contributions..."
                    className={`${inputClass} resize-none`}
                  />
                </div>

                {/* DESCRIPTION */}
                <div>
                  <label className={labelClass}>About Yourself / Description *</label>
                  <textarea
                    name="description"
                    rows={2}
                    placeholder="Tell us about your experience, interests and career goals..."
                    className={`${inputClass} resize-none`}
                  />
                </div>

                {/* PASSWORD */}
                <div className="sm:col-span-2">
                  <label className={labelClass}>Create Password *</label>
                  <div className="relative">
                    <LockKeyhole
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      required
                      type="password"
                      name="password"
                      minLength={8}
                      placeholder="Minimum 8 characters"
                      className={`${inputClass} pl-10`}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* STICKY SUBMIT BAR */}
            <div className="sticky bottom-0 z-20 border-t border-slate-100 bg-white/95 px-5 py-3 backdrop-blur sm:px-8">
              <StatusMessage state={jobSeekerState} />
              <button
                type="submit"
                disabled={isJobSeekerPending}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0876ed] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0663c9] disabled:opacity-60"
              >
                {isJobSeekerPending ? "Submitting..." : "Register as Job Seeker"}
              </button>
            </div>
          </form>

          {/* Compact Footer */}
          <div className="border-t border-slate-100 bg-white px-5 py-2.5 text-center sm:px-8">
            <p className="text-[11px] text-slate-400">
              © {new Date().getFullYear()} AI WorksForce. All rights reserved.
            </p>
          </div>
        </div>
      </section>

      {/* PROFILE IMAGE CROPPER — isolated to the jobseeker profile image field */}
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
                aspect={1}
                cropShape="round"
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
              Your cropped profile image will be saved at 500 × 500 pixels.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}