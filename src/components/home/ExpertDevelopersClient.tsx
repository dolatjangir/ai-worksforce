
"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";

type Developer = {
  id: string;
  name: string;
  image: string;
  role: string;
  knowledgeLevel: string | null;
  description: string;
  skills: string[];
  imageFit?: "cover" | "contain";
  imagePosition?: "top" | "center" | "bottom";
};

type Props = {
  developers: Developer[];
};

function getImageFitClasses(developer: Developer) {
  const fitClass =
    developer.imageFit === "contain" ? "object-contain" : "object-cover";

  const positionClass =
    developer.imagePosition === "center"
      ? "object-center"
      : developer.imagePosition === "bottom"
        ? "object-bottom"
        : "object-top";

  return `${fitClass} ${positionClass}`;
}

export default function ExpertDevelopersClient({ developers }: Props) {
  const [selectedDeveloper, setSelectedDeveloper] =
    useState<Developer | null>(null);

  return (
    <>
      <section className="px-4 py-16 lg:px-6">
        {/* Section Header */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-sm font-bold uppercase tracking-wider text-[#0876ed]">
              Our Candidates
            </span>

            <h2 className="mt-2 text-3xl font-extrabold text-[#071744]">
              Meet Our Candidates
            </h2>

            <p className="mt-2 text-slate-500">
              Get to know the talented students who have applied to be part of AI Workforce.
            </p>
          </div>

          <Link
            href="/candidates"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0876ed] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0668d5]"
          >
            View All Candidates
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* Developer Grid */}
        {developers.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white py-12 text-center text-slate-500">
            No candidates available right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 lg:gap-5 xl:grid-cols-5">
            {developers.map((developer) => (
              <button
                key={developer.id}
                type="button"
                onClick={() => setSelectedDeveloper(developer)}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#0876ed] hover:shadow-lg"
              >
                {/* Profile Image */}
                <div className="h-56 w-full overflow-hidden bg-[#f1f5f9] sm:h-36 lg:h-40">
                  <img
                    src={developer.image || "/default-avatar.png"}
                    alt={developer.name}
                    className={`h-full w-full transition-transform duration-300 group-hover:scale-105 ${getImageFitClasses(developer)}`}
                  />
                </div>

                {/* Developer Details */}
                <div className="p-4">
                  <h3 className="truncate text-base font-extrabold text-[#071744]">
                    {developer.name}
                  </h3>

                  <p className="mt-1 text-sm font-bold text-[#0876ed]">
                    {developer.role}
                  </p>

                  <p className="mt-3 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500">
                    {developer.description}
                  </p>

                  {/* Skills */}
                  <div className="mt-4 flex min-h-12 flex-wrap content-start gap-1.5">
                    {developer.skills.slice(0, 3).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-[#edf6ff] px-2 py-1 text-[10px] font-semibold text-[#0876ed]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  {/* Profile Link */}
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs font-bold text-[#071744]">
                      View Profile
                    </span>

                    <ArrowRight
                      size={16}
                      className="text-[#0876ed] transition-transform group-hover:translate-x-1"
                    />
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Developer Details Popup */}
      {selectedDeveloper && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4"
          onClick={() => setSelectedDeveloper(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedDeveloper(null)}
              className="absolute right-4 top-4 rounded-full p-2 text-slate-500 hover:bg-slate-100"
              aria-label="Close"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-4 pr-8">
              <img
                src={selectedDeveloper.image || "/default-avatar.png"}
                alt={selectedDeveloper.name}
                className={`h-20 w-20 shrink-0 rounded-xl bg-slate-100 ${getImageFitClasses(selectedDeveloper)}`}
              />

              <div>
                <h3 className="text-xl font-extrabold text-[#071744]">
                  {selectedDeveloper.name}
                </h3>

                <p className="mt-1 text-sm font-semibold text-[#0876ed]">
                  {selectedDeveloper.role}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  {selectedDeveloper.knowledgeLevel || "Not specified"}
                </p>
              </div>
            </div>

            <div className="mt-6">
              <h4 className="font-bold text-[#071744]">About</h4>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                {selectedDeveloper.description}
              </p>
            </div>

            <div className="mt-5">
              <h4 className="font-bold text-[#071744]">Skills</h4>

              <div className="mt-3 flex flex-wrap gap-2">
                {selectedDeveloper.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md bg-[#edf6ff] px-3 py-2 text-xs font-semibold text-[#0876ed]"
                  >
                    {skill}
                  </span>
                ))}
              </div> 
            </div>

            <Link
              href={`/candidates/${selectedDeveloper.id}`}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0876ed] px-5 py-3 text-sm font-bold text-white hover:bg-[#0668d5]"
            >
              View Full Profile
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
