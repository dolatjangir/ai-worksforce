
"use client";

import { useState } from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  updateSkillsProjects,
  type SkillsProjectsState,
} from "./actions";

type Project = {
  title: string;
  description: string;
};

type Props = {
  initialSkills: string[];
  initialProjects: Project[];
};

const initialState: SkillsProjectsState = {
  success: false,
  message: "",
};

function SaveButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
    >
      {pending ? "Saving..." : "Save Changes"}
    </button>
  );
}

export default function SkillsProjectsForm({
  initialSkills,
  initialProjects,
}: Props) {
  const [state, formAction] = useActionState(
    updateSkillsProjects,
    initialState
  );

  const [skills, setSkills] = useState(initialSkills);
  const [newSkill, setNewSkill] = useState("");

  const [projects, setProjects] = useState<Project[]>(initialProjects);

  function addSkill() {
    const value = newSkill.trim();

    if (!value) return;

    if (skills.some((skill) => skill.toLowerCase() === value.toLowerCase())) {
      return;
    }

    if (skills.length >= 50) return;

    setSkills([...skills, value]);
    setNewSkill("");
  }

  function removeSkill(index: number) {
    setSkills(skills.filter((_, i) => i !== index));
  }

  function addProject() {
    if (projects.length >= 20) return;

    setProjects([
      ...projects,
      {
        title: "",
        description: "",
      },
    ]);
  }

  function updateProject(
    index: number,
    field: keyof Project,
    value: string
  ) {
    setProjects((current) =>
      current.map((project, i) =>
        i === index ? { ...project, [field]: value } : project
      )
    );
  }

  function removeProject(index: number) {
    setProjects(projects.filter((_, i) => i !== index));
  }

  return (
    <form action={formAction} className="space-y-8">
      {state.message && (
        <div
          className={`rounded-xl border p-4 text-sm ${
            state.success
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {state.message}
        </div>
      )}

      {/* Hidden JSON values submitted to the server action */}
      <input
        type="hidden"
        name="skillsJson"
        value={JSON.stringify(skills)}
      />

      <input
        type="hidden"
        name="projectsJson"
        value={JSON.stringify(projects)}
      />

      {/* Skills Section */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-gray-900">
            My Skills
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Add the technical and professional skills you have.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addSkill();
              }
            }}
            maxLength={60}
            placeholder="e.g. React.js, Python, Data Analysis"
            className="min-w-0 flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <button
            type="button"
            onClick={addSkill}
            disabled={!newSkill.trim() || skills.length >= 50}
            className="rounded-xl bg-blue-50 px-6 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
          >
            + Add Skill
          </button>
        </div>

        <div className="mt-5">
          <p className="mb-3 text-sm font-semibold text-gray-700">
            Added Skills ({skills.length})
          </p>

          {skills.length === 0 ? (
            <p className="rounded-xl border border-dashed border-gray-300 p-6 text-center text-sm text-gray-400">
              No skills added yet.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, index) => (
                <span
                  key={`${skill}-${index}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill(index)}
                    aria-label={`Remove ${skill}`}
                    className="font-bold text-blue-500 hover:text-red-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      <div className="border-t border-gray-100" />

      {/* Projects Section */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              My Projects
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Showcase your work and practical experience.
            </p>
          </div>

          <button
            type="button"
            onClick={addProject}
            disabled={projects.length >= 20}
            className="rounded-xl bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
          >
            + Add Project
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center">
            <p className="text-sm text-gray-500">
              You have not added any projects yet.
            </p>
            <button
              type="button"
              onClick={addProject}
              className="mt-3 text-sm font-semibold text-blue-600 hover:underline"
            >
              Add your first project
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {projects.map((project, index) => (
              <div
                key={index}
                className="rounded-xl border border-gray-200 bg-gray-50 p-5"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-semibold text-gray-800">
                    Project {index + 1}
                  </h3>

                  <button
                    type="button"
                    onClick={() => removeProject(index)}
                    className="text-sm font-medium text-red-500 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Project Title *
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={150}
                      value={project.title}
                      onChange={(e) =>
                        updateProject(index, "title", e.target.value)
                      }
                      placeholder="e.g. AI Powered CRM System"
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                      Project Description
                    </label>
                    <textarea
                      rows={4}
                      maxLength={3000}
                      value={project.description}
                      onChange={(e) =>
                        updateProject(index, "description", e.target.value)
                      }
                      placeholder="Describe what you built, which technologies you used, and your contribution..."
                      className="w-full resize-y rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Save */}
      <div className="flex justify-end border-t border-gray-100 pt-5">
        <SaveButton />
      </div>
    </form>
  );
}
