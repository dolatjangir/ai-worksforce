
"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

type ResumeFormProps = {
  resumeName: string;
  resumeSize: number | null;
  resumeViewLink: string;
};

function formatFileSize(bytes: number | null) {
  if (!bytes) return "Size unavailable";

  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ResumeForm({
  resumeName,
  resumeSize,
}: ResumeFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const extension = resumeName.split(".").pop()?.toLowerCase();
  const isPdf = extension === "pdf";

  const resumeApiUrl = "/api/jobseeker/resume";
  const downloadUrl = `${resumeApiUrl}?download=true`;

  function handleFileChange(selectedFile: File | null) {
    setMessage("");
    setFile(null);

    if (!selectedFile) return;

    const extension = selectedFile.name.split(".").pop()?.toLowerCase();
    const allowed = ["pdf", "doc", "docx"];

    if (!extension || !allowed.includes(extension)) {
      setMessage("Only PDF, DOC, and DOCX files are allowed.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setMessage("File size must not exceed 5 MB.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setFile(selectedFile);
  }

  async function handleUpload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!file) {
      setMessage("Please select a resume first.");
      return;
    }

    setUploading(true);
    setMessage("");
    setSuccess(false);

    try {
      const formData = new FormData();
      formData.append("resume", file);

      const response = await fetch(resumeApiUrl, {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setMessage(result.message || "Resume upload failed.");
        return;
      }

      setSuccess(true);
      setMessage(result.message || "Resume uploaded successfully.");
      setFile(null);
      setPreviewOpen(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      router.refresh();
    } catch (error) {
      console.error("Resume upload error:", error);
      setMessage("Unable to upload resume. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Current Resume */}
      <div>
        <h3 className="text-base font-bold text-gray-900">
          Current Resume
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          Your currently saved resume.
        </p>

        {resumeName ? (
          <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-red-600">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="h-7 w-7"
                    aria-hidden="true"
                  >
                    <path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
                    <path d="M14 3v5h5M8 15h8M8 18h6" />
                  </svg>
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-900">
                    {resumeName}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {formatFileSize(resumeSize)}
                  </p>

                  <span className="mt-1 inline-flex text-xs font-medium text-green-700">
                    Uploaded
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {isPdf && (
                  <button
                    type="button"
                    onClick={() => setPreviewOpen(!previewOpen)}
                    className="rounded-lg border border-green-200 bg-white px-4 py-2 text-sm font-semibold text-green-700 hover:bg-green-100"
                  >
                    {previewOpen ? "Hide Preview" : "View Resume"}
                  </button>
                )}

                <a
                  href={downloadUrl}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Download Resume
                </a>
              </div>
            </div>

            {/* PDF Preview */}
            {isPdf && previewOpen && (
              <div className="mt-5 overflow-hidden rounded-xl border border-gray-200 bg-white">
                <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
                  <h4 className="text-sm font-semibold text-gray-800">
                    Resume Preview
                  </h4>

                  <button
                    type="button"
                    onClick={() => setPreviewOpen(false)}
                    className="text-sm font-medium text-gray-500 hover:text-gray-800"
                  >
                    Close
                  </button>
                </div>

                <iframe
                  src={resumeApiUrl}
                  title="Resume PDF Preview"
                  className="h-[650px] w-full"
                />
              </div>
            )}

            {!isPdf && (
              <p className="mt-3 text-xs text-gray-600">
                DOC and DOCX files are available for download.
              </p>
            )}
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-gray-300 bg-gray-50 p-6 text-center">
            <p className="text-sm font-medium text-gray-700">
              No resume uploaded yet.
            </p>

            <p className="mt-1 text-xs text-gray-500">
              Upload your resume to complete your profile.
            </p>
          </div>
        )}
      </div>

      {/* Upload Form */}
      <form onSubmit={handleUpload} className="space-y-5">
        <div className="border-t border-gray-100 pt-6">
          <h3 className="text-base font-bold text-gray-900">
            {resumeName ? "Replace Resume" : "Upload Resume"}
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Choose your latest resume from your device.
          </p>
        </div>

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/50 px-5 py-10 text-center transition hover:border-blue-400 hover:bg-blue-50">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-blue-600">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <path d="M12 16V4m0 0L7 9m5-5 5 5" />
              <path d="M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
            </svg>
          </div>

          <span className="text-sm font-semibold text-blue-700">
            Click to choose a resume
          </span>

          <span className="mt-2 text-xs text-gray-500">
            PDF, DOC, or DOCX · Maximum 5 MB
          </span>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.doc,.docx"
            className="hidden"
            onChange={(event) =>
              handleFileChange(event.target.files?.[0] || null)
            }
          />
        </label>

        {file && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 p-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-gray-800">
                {file.name}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                {formatFileSize(file.size)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setFile(null);
                if (fileInputRef.current) {
                  fileInputRef.current.value = "";
                }
              }}
              className="text-sm font-medium text-red-600 hover:text-red-700"
            >
              Remove
            </button>
          </div>
        )}

        {message && (
          <div
            className={`rounded-xl border p-4 text-sm ${
              success
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {message}
          </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!file || uploading}
            className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {uploading
              ? "Uploading Resume..."
              : resumeName
                ? "Replace Resume"
                : "Upload Resume"}
          </button>
        </div>
      </form>
    </div>
  );
}
