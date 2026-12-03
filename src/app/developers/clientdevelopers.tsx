
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, ArrowRight, SlidersHorizontal, X } from "lucide-react";

const developers = [
  {
    id: "1",
    name: "Rahul Sharma",
    role: "Full Stack Developer",
    experience: "2 Years",
    image: "https://i.pravatar.cc/500?img=12",
    description:
      "Experienced full stack developer specializing in modern web applications and scalable backend systems.",
    skills: ["React", "Next.js", "Node.js", "MongoDB"],
  },
  {
    id: "2",
    name: "Priya Verma",
    role: "Frontend Developer",
    experience: "1 Year",
    image: "https://i.pravatar.cc/500?img=47",
    description:
      "Creative frontend developer focused on responsive interfaces and excellent user experiences.",
    skills: ["HTML", "CSS", "JavaScript", "React"],
  },
  {
    id: "3",
    name: "Amit Singh",
    role: "Backend Developer",
    experience: "3 Years",
    image: "https://i.pravatar.cc/500?img=13",
    description:
      "Backend developer experienced in API development, databases and server-side applications.",
    skills: ["Node.js", "Express", "MySQL", "MongoDB"],
  },
  {
    id: "4",
    name: "Neha Gupta",
    role: "Python Developer",
    experience: "2 Years",
    image: "https://i.pravatar.cc/500?img=44",
    description:
      "Python developer passionate about automation, data processing and AI-powered applications.",
    skills: ["Python", "Django", "FastAPI", "PostgreSQL"],
  },
  {
    id: "5",
    name: "Vikas Kumar",
    role: "Full Stack Developer",
    experience: "4 Years",
    image: "https://i.pravatar.cc/500?img=14",
    description:
      "Full stack engineer building scalable web platforms with modern frontend and backend technologies.",
    skills: ["React", "Node.js", "TypeScript", "AWS"],
  },
  {
    id: "6",
    name: "Anjali Mehta",
    role: "UI/UX Developer",
    experience: "1 Year",
    image: "https://i.pravatar.cc/500?img=49",
    description:
      "UI/UX designer and frontend developer creating clean and user-friendly digital experiences.",
    skills: ["Figma", "HTML", "CSS", "Tailwind CSS"],
  },
  {
    id: "7",
    name: "Rohit Jain",
    role: "AI/ML Developer",
    experience: "3 Years",
    image: "https://i.pravatar.cc/500?img=15",
    description:
      "AI and machine learning developer working on intelligent automation and predictive solutions.",
    skills: ["Python", "TensorFlow", "Machine Learning", "OpenAI"],
  },
  {
    id: "8",
    name: "Sneha Sharma",
    role: "Frontend Developer",
    experience: "2 Years",
    image: "https://i.pravatar.cc/500?img=45",
    description:
      "Frontend developer specializing in interactive web applications and responsive UI development.",
    skills: ["React", "Next.js", "JavaScript", "Tailwind CSS"],
  },
];

export default function DevelopersPage() {
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState("All Roles");
  const [selectedExperience, setSelectedExperience] = useState("All Experience");
  const [selectedSkill, setSelectedSkill] = useState("All Skills");

  const roles = useMemo(
    () => [...new Set(developers.map((d) => d.role))],
    []
  );

  const experiences = useMemo(
    () => [...new Set(developers.map((d) => d.experience))],
    []
  );

  const skills = useMemo(
    () => [...new Set(developers.flatMap((d) => d.skills))].sort(),
    []
  );

  const filteredDevelopers = useMemo(() => {
    return developers.filter((developer) => {
      const query = search.toLowerCase();

      const matchesSearch =
        developer.name.toLowerCase().includes(query) ||
        developer.role.toLowerCase().includes(query) ||
        developer.skills.some((skill) =>
          skill.toLowerCase().includes(query)
        );

      const matchesRole =
        selectedRole === "All Roles" ||
        developer.role === selectedRole;

      const matchesExperience =
        selectedExperience === "All Experience" ||
        developer.experience === selectedExperience;

      const matchesSkill =
        selectedSkill === "All Skills" ||
        developer.skills.includes(selectedSkill);

      return (
        matchesSearch &&
        matchesRole &&
        matchesExperience &&
        matchesSkill
      );
    });
  }, [search, selectedRole, selectedExperience, selectedSkill]);

  const clearFilters = () => {
    setSearch("");
    setSelectedRole("All Roles");
    setSelectedExperience("All Experience");
    setSelectedSkill("All Skills");
  };

  return (
    <main className="min-h-screen bg-[#f7faff]">

      {/* HERO */}
      <section className="bg-[#071744] px-5 py-20 text-center">
        <p className="font-bold uppercase tracking-widest text-blue-400">
          Our Talent Network
        </p>

        <h1 className="mt-4 text-3xl font-extrabold text-white md:text-5xl">
          Explore Our Developers
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-slate-300">
          Find skilled developers with the right experience,
          technical expertise and skills for your next project.
        </p>
      </section>

      {/* DIRECTORY */}
      <section className="mx-auto max-w-7xl px-5 py-12">

        {/* SEARCH */}
        <div className="mb-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

          <div className="relative">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              size={20}
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search developer by name, role or skill..."
              className="w-full rounded-xl border border-slate-200 py-3 pl-12 pr-4 outline-none focus:border-[#0876ed]"
            />
          </div>

          {/* FILTERS */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-[#0876ed]"
            >
              <option>All Roles</option>
              {roles.map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>

            <select
              value={selectedExperience}
              onChange={(e) => setSelectedExperience(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-[#0876ed]"
            >
              <option>All Experience</option>
              {experiences.map((exp) => (
                <option key={exp} value={exp}>{exp}</option>
              ))}
            </select>

            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-[#0876ed]"
            >
              <option>All Skills</option>
              {skills.map((skill) => (
                <option key={skill} value={skill}>{skill}</option>
              ))}
            </select>

          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">

            <p className="text-sm text-slate-500">
              <span className="font-bold text-[#071744]">
                {filteredDevelopers.length}
              </span>{" "}
              Developers Found
            </p>

            <button
              onClick={clearFilters}
              className="flex items-center gap-2 text-sm font-bold text-[#0876ed] hover:text-blue-800"
            >
              <X size={16} />
              Clear All Filters
            </button>

          </div>
        </div>

        {/* DEVELOPER CARDS */}
        {filteredDevelopers.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            {filteredDevelopers.map((developer) => (
              <Link
                key={developer.id}
                href={`/developers/${developer.id}`}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-[#0876ed] hover:shadow-xl"
              >
                <div className="relative h-60 overflow-hidden bg-[#edf5ff]">

                  <img
                    src={developer.image}
                    alt={developer.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#0876ed] shadow">
                    {developer.experience} Experience
                  </span>
                </div>

                <div className="p-4">

                  <h3 className="text-lg font-extrabold text-[#071744]">
                    {developer.name}
                  </h3>

                  <p className="mt-1 text-sm font-bold text-[#0876ed]">
                    {developer.role}
                  </p>

                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-500">
                    {developer.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {developer.skills.slice(0, 3).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-[#edf6ff] px-2 py-1 text-xs font-semibold text-[#0876ed]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-sm font-bold text-[#071744]">
                      View Full Profile
                    </span>
                    <ArrowRight
                      size={17}
                      className="text-[#0876ed] transition group-hover:translate-x-1"
                    />
                  </div>

                </div>
              </Link>
            ))}

          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white py-20 text-center">
            <Search className="mx-auto text-slate-400" size={40} />

            <h3 className="mt-4 text-xl font-bold text-[#071744]">
              No Developers Found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try changing your search or filters.
            </p>

            <button
              onClick={clearFilters}
              className="mt-5 rounded-lg bg-[#0876ed] px-5 py-3 font-bold text-white"
            >
              Reset Filters
            </button>
          </div>
        )}

      </section>
    </main>
  );
}
