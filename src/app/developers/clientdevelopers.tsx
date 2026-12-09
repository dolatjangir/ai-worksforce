
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  ArrowRight,
  X,
  GraduationCap,
  BriefcaseBusiness,
  Code2,
  Users,
  RefreshCw,
} from "lucide-react";

type Developer = {
  id: string;
  name: string;
  image: string | null;
  qualification: string;
  knowledgeLevel: string;
  skills: string[];
  description: string;
  joinedAt: string;
};

export default function DevelopersPage() {
  // States
  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedQualification, setSelectedQualification] =
    useState("All Qualifications");

  const [selectedLevel, setSelectedLevel] =
    useState("All Levels");

  const [selectedSkill, setSelectedSkill] =
    useState("All Skills");

  // Fetch jobseekers from database
  const fetchDevelopers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/developers", {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch jobseekers.");
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(
          result.message || "Unable to load jobseekers."
        );
      }

      setDevelopers(result.data || []);
    } catch (err) {
      console.error("Developer Fetch Error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevelopers();
  }, []);

  // Dynamic qualifications
  const qualifications = useMemo(
    () =>
      [
        ...new Set(
          developers
            .map((d) => d.qualification)
            .filter(Boolean)
        ),
      ].sort(),
    [developers]
  );

  // Dynamic knowledge levels
  const levels = useMemo(
    () =>
      [
        ...new Set(
          developers
            .map((d) => d.knowledgeLevel)
            .filter(Boolean)
        ),
      ].sort(),
    [developers]
  );

  // Dynamic skills
  const skills = useMemo(
    () =>
      [
        ...new Set(
          developers.flatMap((d) => d.skills)
        ),
      ].sort(),
    [developers]
  );

  // Search and filtering
  const filteredDevelopers = useMemo(() => {
    const query = search.toLowerCase().trim();

    return developers.filter((developer) => {
      const matchesSearch =
        developer.name.toLowerCase().includes(query) ||
        developer.qualification.toLowerCase().includes(query) ||
        developer.knowledgeLevel.toLowerCase().includes(query) ||
        developer.description.toLowerCase().includes(query) ||
        developer.skills.some((skill) =>
          skill.toLowerCase().includes(query)
        );

      const matchesQualification =
        selectedQualification === "All Qualifications" ||
        developer.qualification === selectedQualification;

      const matchesLevel =
        selectedLevel === "All Levels" ||
        developer.knowledgeLevel === selectedLevel;

      const matchesSkill =
        selectedSkill === "All Skills" ||
        developer.skills.includes(selectedSkill);

      return (
        matchesSearch &&
        matchesQualification &&
        matchesLevel &&
        matchesSkill
      );
    });
  }, [
    developers,
    search,
    selectedQualification,
    selectedLevel,
    selectedSkill,
  ]);

  // Clear filters
  const clearFilters = () => {
    setSearch("");
    setSelectedQualification("All Qualifications");
    setSelectedLevel("All Levels");
    setSelectedSkill("All Skills");
  };

  const hasActiveFilters =
    search !== "" ||
    selectedQualification !== "All Qualifications" ||
    selectedLevel !== "All Levels" ||
    selectedSkill !== "All Skills";

  return (
    <main className="min-h-screen bg-[#f7faff]">

      {/* HERO SECTION */}
      <section className="bg-[#071744] px-5 py-16 text-center md:py-20">

        <p className="font-bold uppercase tracking-widest text-blue-400">
          Our Talent Network
        </p>

        <h1 className="mt-4 text-3xl font-extrabold text-white md:text-5xl">
          Explore Our Jobseekers
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-300 md:text-base">
          Discover talented professionals, explore their
          qualifications and technical skills, and connect
          with the right candidates for your organization.
        </p>

      </section>

      {/* MAIN DIRECTORY */}
      <section className="mx-auto max-w-[1600px] px-5 py-12 lg:px-8">

        {/* STATISTICS */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">

              <div className="rounded-lg bg-blue-50 p-3 text-[#0876ed]">
                <Users size={22} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Total Jobseekers
                </p>

                <h3 className="text-2xl font-extrabold text-[#071744]">
                  {loading ? "..." : developers.length}
                </h3>
              </div>

            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">

              <div className="rounded-lg bg-blue-50 p-3 text-[#0876ed]">
                <GraduationCap size={22} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Qualifications
                </p>

                <h3 className="text-2xl font-extrabold text-[#071744]">
                  {loading ? "..." : qualifications.length}
                </h3>
              </div>

            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">

              <div className="rounded-lg bg-blue-50 p-3 text-[#0876ed]">
                <Code2 size={22} />
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Technical Skills
                </p>

                <h3 className="text-2xl font-extrabold text-[#071744]">
                  {loading ? "..." : skills.length}
                </h3>
              </div>

            </div>
          </div>

        </div>

        {/* SEARCH AND FILTERS */}
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          {/* SEARCH */}
          <div className="relative">

            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              size={20}
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, qualification, knowledge level or skill..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-12 pr-4 text-sm outline-none transition focus:border-[#0876ed] focus:ring-2 focus:ring-blue-100"
            />

          </div>

          {/* FILTERS */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            {/* QUALIFICATION */}
            <select
              value={selectedQualification}
              onChange={(e) =>
                setSelectedQualification(e.target.value)
              }
              className="rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-[#0876ed]"
            >
              <option>All Qualifications</option>

              {qualifications.map((qualification) => (
                <option
                  key={qualification}
                  value={qualification}
                >
                  {qualification}
                </option>
              ))}
            </select>

            {/* KNOWLEDGE LEVEL */}
            <select
              value={selectedLevel}
              onChange={(e) =>
                setSelectedLevel(e.target.value)
              }
              className="rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-[#0876ed]"
            >
              <option>All Levels</option>

              {levels.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>

            {/* SKILLS */}
            <select
              value={selectedSkill}
              onChange={(e) =>
                setSelectedSkill(e.target.value)
              }
              className="rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-[#0876ed]"
            >
              <option>All Skills</option>

              {skills.map((skill) => (
                <option key={skill} value={skill}>
                  {skill}
                </option>
              ))}
            </select>

          </div>

          {/* RESULTS AND CLEAR */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">

            <p className="text-sm text-slate-500">
              <span className="font-bold text-[#071744]">
                {loading ? "..." : filteredDevelopers.length}
              </span>{" "}
              Jobseekers Found
            </p>

            <div className="flex items-center gap-4">

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="flex items-center gap-2 text-sm font-bold text-[#0876ed] hover:text-blue-800"
                >
                  <X size={16} />
                  Clear Filters
                </button>
              )}

              <button
                type="button"
                onClick={fetchDevelopers}
                disabled={loading}
                className="flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-[#0876ed] disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>

            </div>

          </div>

        </div>

        {/* LOADING STATE */}
        {loading && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">

            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="animate-pulse overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <div className="h-40 bg-slate-200" />

                <div className="space-y-3 p-4">
                  <div className="h-5 w-3/4 rounded bg-slate-200" />
                  <div className="h-4 w-1/2 rounded bg-slate-200" />
                  <div className="h-4 w-full rounded bg-slate-200" />
                  <div className="h-8 w-full rounded bg-slate-200" />
                </div>

              </div>
            ))}

          </div>
        )}

        {/* ERROR STATE */}
        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-white py-16 text-center">

            <h3 className="text-xl font-bold text-red-600">
              Unable to Load Jobseekers
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {error}
            </p>

            <button
              type="button"
              onClick={fetchDevelopers}
              className="mt-5 rounded-lg bg-[#0876ed] px-5 py-3 font-bold text-white hover:bg-blue-700"
            >
              Try Again
            </button>

          </div>
        )}

        {/* JOBSEEKER CARDS */}
        {!loading && !error && filteredDevelopers.length > 0 && (

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">

            {filteredDevelopers.map((developer) => (

              <Link
                key={developer.id}
                href={`/developers/${developer.id}`}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#0876ed] hover:shadow-xl"
              >

                {/* PROFILE IMAGE */}
                <div className="h-40 overflow-hidden bg-[#edf5ff]">

                  {developer.image ? (
                    <img
                      src={developer.image}
                      alt={developer.name}
                      loading="lazy"
                      className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 text-4xl font-extrabold text-[#0876ed]">
                      {developer.name.charAt(0).toUpperCase()}
                    </div>
                  )}

                </div>

                {/* DETAILS */}
                <div className="p-4">

                  <h3 className="truncate text-base font-extrabold text-[#071744]">
                    {developer.name}
                  </h3>

                  <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#0876ed]">
                    <GraduationCap size={15} />
                    <span className="truncate">
                      {developer.qualification}
                    </span>
                  </p>

                  {/* KNOWLEDGE LEVEL */}
                  <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">

                    <BriefcaseBusiness size={14} />

                    <span className="font-semibold text-slate-700">
                      {developer.knowledgeLevel}
                    </span>

                  </div>

                  {/* DESCRIPTION */}
                  <p className="mt-3 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500">
                    {developer.description || "No profile description available."}
                  </p>

                  {/* SKILLS */}
                  <div className="mt-4 flex min-h-12 flex-wrap content-start gap-1.5">

                    {developer.skills.slice(0, 3).map((skill) => (

                      <span
                        key={skill}
                        className="rounded-md bg-[#edf6ff] px-2 py-1 text-[10px] font-semibold text-[#0876ed]"
                      >
                        {skill}
                      </span>

                    ))}

                    {developer.skills.length > 3 && (
                      <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500">
                        +{developer.skills.length - 3}
                      </span>
                    )}

                  </div>

                  {/* PROFILE LINK */}
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">

                    <span className="text-xs font-bold text-[#071744]">
                      View Full Profile
                    </span>

                    <ArrowRight
                      size={16}
                      className="text-[#0876ed] transition group-hover:translate-x-1"
                    />

                  </div>

                </div>

              </Link>

            ))}

          </div>

        )}

        {/* EMPTY STATE */}
        {!loading && !error && filteredDevelopers.length === 0 && (

          <div className="rounded-2xl border border-slate-200 bg-white py-20 text-center">

            <Search
              className="mx-auto text-slate-400"
              size={42}
            />

            <h3 className="mt-4 text-xl font-bold text-[#071744]">
              {developers.length === 0
                ? "No Jobseekers Registered Yet"
                : "No Jobseekers Found"}
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              {developers.length === 0
                ? "Registered active jobseekers will appear here."
                : "Try changing your search or filters."}
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-lg bg-[#0876ed] px-5 py-3 font-bold text-white hover:bg-blue-700"
              >
                Reset Filters
              </button>
            )}

          </div>

        )}

      </section>

    </main>
  );
}
