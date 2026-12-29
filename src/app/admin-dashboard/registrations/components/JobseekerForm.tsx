"use client";

import {
  startTransition,
  useActionState,
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Cropper, { type Area, type Point } from "react-easy-crop";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";
import {
  updateJobseeker,
  approveAdminJobseeker,
  type RegistrationState,
} from "../actions";

type JobseekerData = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  qualification: string | null;
  knowledgeLevel: string | null;
  description: string | null;
  adminComment: string | null;
  resumeViewLink: string | null;
  profileImage: string | null;
};

type Props = {
  jobseeker?: JobseekerData | null;
  onClose: () => void;
};

const initialState: RegistrationState = {
  success: false,
  message: "",
};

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

// Uploads the cropped image and returns its URL.
async function uploadProfileImage(image: File): Promise<string> {
  const imageData = new FormData();
  imageData.append("file", image);

  const response = await fetch("/api/upload/profile-image", {
    method: "POST",
    body: imageData,
  });
  const result = await response.json();

  if (!response.ok || !result.success || !result.imageUrl) {
    throw new Error(result.message || "Profile image upload failed.");
  }

  return result.imageUrl;
}

async function updateWithFiles(
  previousState: RegistrationState,
  formData: FormData
): Promise<RegistrationState> {
  try {
    const id = String(formData.get("id") || "");
    const image = formData.get("profileImage");
    const resume = formData.get("resume");

    // Files are not sent to the server action.
    formData.delete("profileImage");
    formData.delete("resume");

    if (image instanceof File && image.size > 0) {
      formData.set("profileImage", await uploadProfileImage(image));
    }

    if (resume instanceof File && resume.size > 0) {
      const resumeData = new FormData();
      resumeData.append("resume", resume);

      const response = await fetch(
        `/api/admin/candidates/${encodeURIComponent(id)}/resume`,
        { method: "POST", body: resumeData }
      );
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Resume upload failed.");
      }
    }

    return await updateJobseeker(previousState, formData);
  } catch (error) {
    console.error("Admin update jobseeker error:", error);
    return {
      success: false,
      message: error instanceof Error ? error.message : "Unable to update jobseeker.",
    };
  }
}

// Same upload steps as the public register page, without the automatic login.
async function createWithFiles(
  _previousState: RegistrationState,
  formData: FormData
): Promise<RegistrationState> {
  const fail = (message: string) => ({ success: false, message });

  try {
    const password = String(formData.get("password") || "");
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) {
      return fail("Password needs 8 characters, uppercase, lowercase and a number.");
    }

    const image = formData.get("profileImage");
    formData.delete("profileImage");

    if (image instanceof File && image.size > 0) {
      formData.set("profileImage", await uploadProfileImage(image));
    }

    const response = await fetch("/api/register/jobseeker", {
      method: "POST",
      body: formData,
    });
    const result = await response.json();

    if (!response.ok || !result.success) {
      const details = (result.errors ?? [])
        .map((item: { field: string; message: string }) => `${item.field}: ${item.message}`)
        .join(", ");
      const message = result.message || "Unable to create jobseeker.";
      return fail(details ? `${message} (${details})` : message);
    }

    try {
      await approveAdminJobseeker(String(formData.get("email") || ""));
    } catch {
      return fail("Jobseeker created, but approval failed. Approve it in Candidate Requests.");
    }

    return { success: true, message: "Jobseeker registered successfully." };
  } catch (error) {
    console.error("Admin create jobseeker error:", error);
    return fail("Unable to create jobseeker. Please try again.");
  }
}

function SaveButton({ editing, saving }: { editing: boolean; saving: boolean }) {
  const status = useFormStatus();
  const pending = status.pending || saving;

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
    >
      {pending
        ? "Saving..."
        : editing
          ? "Update Jobseeker"
          : "Create Jobseeker"}
    </button>
  );
}

export default function JobseekerForm({
  jobseeker,
  onClose,
}: Props) {
  const editing = Boolean(jobseeker);
  const router = useRouter();
  const [showResume, setShowResume] = useState(false);
  const resumeUrl = jobseeker
    ? `/api/admin/candidates/${encodeURIComponent(jobseeker.id)}/resume`
    : "";

  const action = editing ? updateWithFiles : createWithFiles;

  const [state, formAction, isPending] = useActionState(action, initialState);

  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [cropImage, setCropImage] = useState<string | null>(null);
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [isCropping, setIsCropping] = useState(false);
  const showCropper = Boolean(cropImage);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets the same file be chosen again
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      alert("Please upload a JPG, PNG or WEBP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5 MB.");
      return;
    }

    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
    setCropImage(URL.createObjectURL(file));
  };

  const handleCancelCrop = () => {
    if (cropImage) URL.revokeObjectURL(cropImage);
    setCropImage(null);
    setCroppedAreaPixels(null);
  };

  const handleCropComplete = (_area: Area, croppedPixels: Area) => {
    setCroppedAreaPixels(croppedPixels);
  };

  const handleSaveCrop = async () => {
    if (!cropImage || !croppedAreaPixels || isCropping) return;
    setIsCropping(true);

    try {
      const blob = await getCroppedImage(cropImage, croppedAreaPixels);
      const file = new File([blob], "profile-image.jpg", { type: "image/jpeg" });
      setProfileImage(file);
      setImagePreview(URL.createObjectURL(file));
      handleCancelCrop();
    } catch {
      alert("Unable to crop this image. Please try another image.");
    } finally {
      setIsCropping(false);
    }
  };

  const handleResumeChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!/\.(pdf|docx?)$/i.test(file.name) || file.size > 5 * 1024 * 1024) {
      alert("Please upload a PDF, DOC or DOCX file up to 5 MB.");
      e.target.value = "";
    }
  };

  // onSubmit (not action) so a failed save does not clear the fields.
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (showCropper) return;

    const formData = new FormData(e.currentTarget);
    if (profileImage) formData.set("profileImage", profileImage);
    startTransition(() => formAction(formData));
  };

  useEffect(() => {
    if (state.success) {
      router.refresh();
      onClose();
    }
  }, [state.success, router, onClose]);

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5"
    >
      {editing && (
        <input type="hidden" name="id" value={jobseeker!.id} />
      )}

      {state.message && (
        <div
          className={`rounded-xl border p-3 text-sm ${
            state.success
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {state.message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Full Name *
          </label>
          <input
            name="fullName"
            required
            maxLength={100}
            defaultValue={jobseeker?.fullName || ""}
            placeholder="Enter full name"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Email Address *
          </label>
          <input
            name="email"
            type="email"
            required
            disabled={editing}
            defaultValue={jobseeker?.email || ""}
            placeholder="user@example.com"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
          />
          {editing && (
            <p className="mt-1 text-xs text-gray-400">
              Login email cannot be changed here.
            </p>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Phone Number *
          </label>
          <input
            name="phone"
            type="tel"
            required
            maxLength={20}
            defaultValue={jobseeker?.phone || ""}
            placeholder="Enter phone number"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Qualification
          </label>
          <input
            name="qualification"
            maxLength={150}
            defaultValue={jobseeker?.qualification || ""}
            placeholder="e.g. B.Tech, BCA, MBA"
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        {/* Knowledge Level is commented out
          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Knowledge Level
            </label>
            <select
              name="knowledgeLevel"
              defaultValue={jobseeker?.knowledgeLevel || ""}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="">Select knowledge level</option>
              <option value="Basic">Basic</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Expert">Expert</option>
            </select>
          </div>
        */}

        {!editing && (
          <div className="sm:col-span-2">
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Initial Password *
            </label>
            <input
              name="password"
              type="password"
              required
              minLength={8}
              maxLength={72}
              autoComplete="new-password"
              placeholder="Create a temporary password"
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
            <p className="mt-1 text-xs text-gray-400">
              At least 8 characters, including uppercase, lowercase and a number.
            </p>
          </div>
        )}

        <div className="sm:col-span-2">
          <label htmlFor="profileImage" className="mb-2 block text-sm font-medium text-gray-700">
            Profile Image
          </label>
          <div className="flex items-center gap-4">
            {imagePreview && (
              <img
                src={imagePreview}
                alt="Cropped profile preview"
                className="h-[60px] w-20 rounded-lg object-cover"
              />
            )}
            <input
              id="profileImage"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm"
            />
          </div>
          <p className="mt-1 text-xs text-gray-400">
            JPG, PNG or WEBP. Maximum 5 MB.
            {profileImage && " Cropped image selected."}
          </p>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="resume" className="mb-2 block text-sm font-medium text-gray-700">
            Resume
          </label>
          <input
            id="resume"
            name="resume"
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleResumeChange}
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm"
          />
          <p className="mt-1 text-xs text-gray-400">PDF, DOC or DOCX. Maximum 5 MB.</p>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-2 block text-sm font-medium text-gray-700">
            About Jobseeker
          </label>
          <textarea
            name="description"
            rows={4}
            maxLength={2000}
            defaultValue={jobseeker?.description || ""}
            placeholder="Enter profile description..."
            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        {editing && (
          <div className="sm:col-span-2">
            <label
              htmlFor="adminComment"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Admin Comment
            </label>
            <textarea
              id="adminComment"
              name="adminComment"
              rows={3}
              maxLength={2000}
              defaultValue={jobseeker?.adminComment || ""}
              placeholder="Write a private note about this jobseeker..."
              className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
            />
            <p className="mt-1 text-xs text-gray-400">
              Only for admins. Not shown on the public website.
            </p>
          </div>
        )}
      </div>

      {jobseeker?.resumeViewLink && (
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => setShowResume((current) => !current)}
              aria-expanded={showResume}
              className="flex-1 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              {showResume ? "Hide Resume" : "Show Resume"}
            </button>
            <a
              href={`${resumeUrl}?download=true`}
              className="flex-1 rounded-xl border border-gray-200 bg-white px-5 py-3 text-center text-sm font-semibold text-gray-600 hover:bg-gray-100"
            >
              Download
            </a>
          </div>

          {showResume && (
            <iframe
              src={resumeUrl}
              title={`Resume of ${jobseeker.fullName}`}
              className="mt-4 h-[70vh] w-full rounded-lg border border-gray-200 bg-white"
            />
          )}
        </div>
      )}

      <div className="flex justify-end gap-3 border-t border-gray-100 pt-5">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
        >
          Cancel
        </button>
        <SaveButton editing={editing} saving={isPending} />
      </div>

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
                  Crop Profile Picture
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Move the image and adjust the zoom to fit the profile.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCancelCrop}
                disabled={isCropping}
                aria-label="Close image cropper"
                className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
              >
                <span aria-hidden="true" className="text-xl">×</span>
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
    </form>
  );
}