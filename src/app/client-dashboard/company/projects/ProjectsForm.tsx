
"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  FileText,
  AlignLeft,
  Code2,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Lightbulb,
} from "lucide-react";

import {
  updateCompanyProject,
  type ProjectState,
} from "./actions";

const initialState: ProjectState = {};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Save size={17} />
      {pending ? "Saving..." : "Save Project"}
    </button>
  );
}

type ProjectsFormProps = {
  project: {
    projectTitle: string;
    projectDescription: string;
    expertSkillsRequired: string;
  };
};

export default function ProjectsForm({ project }: ProjectsFormProps) {
  const [state, formAction] = useActionState(
    updateCompanyProject,
    initialState
  );

  return (
    <form action={formAction} className="space-y-6">

      {/* Response Message */}
      {state.message && (
        <div
          className={`flex items-start gap-3 rounded-xl border p-4 ${
            state.success
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {state.success ? (
            <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
          ) : (
            <AlertCircle size={20} className="mt-0.5 shrink-0" />
          )}

          <p className="text-sm font-medium">{state.message}</p>
        </div>
      )}

      {/* Project Title */}
      <div>
        <label
          htmlFor="projectTitle"
          className="mb-2 block text-sm font-semibold text-slate-700"
        >
          Project Title
        </label>

        <div className="relative">
          <FileText
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            id="projectTitle"
            name="projectTitle"
            type="text"
            maxLength={200}
            defaultValue={project.projectTitle}
            placeholder="Example: Website Development"
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {state.errors?.projectTitle && (
          <p className="mt-1 text-xs text-red-600">
            {state.errors.projectTitle}
          </p>
        )}
      </div>

      {/* Project Description */}
      <div>
        <label
          htmlFor="projectDescription"
          className="mb-2 block text-sm font-semibold text-slate-700"
        >
          Project Description
        </label>

        <div className="relative">
          <AlignLeft
            size={19}
            className="absolute left-4 top-4 text-slate-400"
          />

          <textarea
            id="projectDescription"
            name="projectDescription"
            rows={7}
            maxLength={5000}
            defaultValue={project.projectDescription}
            placeholder="Describe your project, objectives, requirements and expected work..."
            className="w-full resize-y rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm leading-6 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {state.errors?.projectDescription && (
          <p className="mt-1 text-xs text-red-600">
            {state.errors.projectDescription}
          </p>
        )}

        <p className="mt-2 text-xs text-slate-400">
          Maximum 5000 characters.
        </p>
      </div>

      {/* Required Skills */}
      <div>
        <label
          htmlFor="expertSkillsRequired"
          className="mb-2 block text-sm font-semibold text-slate-700"
        >
          Required Skills
        </label>

        <div className="relative">
          <Code2
            size={19}
            className="absolute left-4 top-4 text-slate-400"
          />

          <textarea
            id="expertSkillsRequired"
            name="expertSkillsRequired"
            rows={4}
            maxLength={2000}
            defaultValue={project.expertSkillsRequired}
            placeholder="Example: React, Next.js, Node.js, Python, AI"
            className="w-full resize-y rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm leading-6 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {state.errors?.expertSkillsRequired && (
          <p className="mt-1 text-xs text-red-600">
            {state.errors.expertSkillsRequired}
          </p>
        )}

        <div className="mt-3 flex items-start gap-2 rounded-xl bg-blue-50 p-3 text-blue-700">
          <Lightbulb size={17} className="mt-0.5 shrink-0" />

          <p className="text-xs leading-5">
            Enter skills separated by commas. Example: React, Node.js,
            Python, UI/UX Design.
          </p>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
        <button
          type="reset"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
        >
          <RotateCcw size={16} />
          Reset
        </button>

        <SubmitButton />
      </div>
    </form>
  );
}
