
"use client";

import { useState } from "react";

export default function ResumePreview() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
      >
        {isOpen ? "Hide Resume" : "View Resume"}
      </button>

      <div
        className={`grid transition-all duration-500 ease-in-out ${
          isOpen
            ? "mt-4 grid-rows-[1fr] opacity-100"
            : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          {isOpen && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 shadow-sm">
              <iframe
                src="/api/jobseeker/resume"
                title="My Resume Preview"
                className="h-[650px] w-full bg-white"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
