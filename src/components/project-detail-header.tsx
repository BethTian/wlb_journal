"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowLeft, Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import { saveProjectAction, type ProjectActionState } from "@/app/projects/actions";
import { DashboardCard } from "@/components/dashboard-card";
import { PageHeader } from "@/components/page-header";

type ProjectDetailHeaderProps = {
  project: {
    id: string;
    title: string;
    description: string | null;
    category: "ACADEMIC" | "LIFE";
    status: "ACTIVE" | "ON_HOLD" | "COMPLETED" | "ARCHIVED";
    startDate: string | null;
    endDate: string | null;
  };
  activeGoalsCount: number;
};

type ProjectFormValues = {
  projectId: string;
  title: string;
  description: string;
  category: "ACADEMIC" | "LIFE";
  status: "ACTIVE" | "ON_HOLD" | "COMPLETED" | "ARCHIVED";
  startDate: string;
  endDate: string;
};

function toDateInputValue(value: string | null) {
  return value ? value.slice(0, 10) : "";
}

function buildInitialValues(project: ProjectDetailHeaderProps["project"]): ProjectFormValues {
  return {
    projectId: project.id,
    title: project.title,
    description: project.description ?? "",
    category: project.category,
    status: project.status,
    startDate: toDateInputValue(project.startDate),
    endDate: toDateInputValue(project.endDate),
  };
}

export function ProjectDetailHeader({ project, activeGoalsCount }: ProjectDetailHeaderProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [formValues, setFormValues] = useState<ProjectFormValues>(buildInitialValues(project));
  const [formError, setFormError] = useState<string | undefined>();
  const [isSaving, startSaveTransition] = useTransition();

  function resetForm() {
    setFormValues(buildInitialValues(project));
    setFormError(undefined);
    setIsEditing(false);
  }

  function handleSubmit(formData: FormData) {
    startSaveTransition(async () => {
      const result: ProjectActionState = await saveProjectAction({}, formData);

      if (result.error) {
        setFormError(result.error);
        return;
      }

      setFormError(undefined);
      setIsEditing(false);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        badge={`${project.category === "ACADEMIC" ? "Academic" : "Life"} project`}
        title={project.title}
        description={
          project.description ||
          "This project is now acting as a home for related goals and journal writing."
        }
        actions={
          <div className="flex flex-wrap gap-3">
            <button
              className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)] transition hover:bg-[var(--color-card-alt)]"
              onClick={() => {
                setFormValues(buildInitialValues(project));
                setFormError(undefined);
                setIsEditing((current) => !current);
              }}
              type="button"
            >
              <Pencil size={16} />
              {isEditing ? "Close edit" : "Edit project"}
            </button>

            <Link
              className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)] transition hover:bg-[var(--color-border)]"
              href="/projects"
            >
              <ArrowLeft size={16} />
              Back to projects
            </Link>
          </div>
        }
        stats={[
          { label: "Category", value: project.category === "ACADEMIC" ? "Academic" : "Life" },
          {
            label: "Date range",
            value: `${project.startDate ? new Date(project.startDate).toLocaleDateString() : "No start date"} to ${
              project.endDate ? new Date(project.endDate).toLocaleDateString() : "No end date"
            }`,
          },
          {
            label: "Current signal",
            value: `${activeGoalsCount} active goals are currently pushing this project forward.`,
          },
        ]}
      />

      {isEditing ? (
        <DashboardCard title="Edit Project" eyebrow="Update this workspace">
          <form action={handleSubmit} className="space-y-4">
            <input name="projectId" type="hidden" value={formValues.projectId} />

            <input
              className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
              name="title"
              onChange={(event) =>
                setFormValues((current) => ({
                  ...current,
                  title: event.target.value,
                }))
              }
              placeholder="Project title"
              value={formValues.title}
            />

            <textarea
              className="min-h-24 w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm leading-7 text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
              name="description"
              onChange={(event) =>
                setFormValues((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              placeholder="What is this project for?"
              value={formValues.description}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <select
                className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
                name="category"
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    category: event.target.value as ProjectFormValues["category"],
                  }))
                }
                value={formValues.category}
              >
                <option value="ACADEMIC">Academic</option>
                <option value="LIFE">Life</option>
              </select>

              <select
                className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
                name="status"
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    status: event.target.value as ProjectFormValues["status"],
                  }))
                }
                value={formValues.status}
              >
                <option value="ACTIVE">Active</option>
                <option value="ON_HOLD">On hold</option>
                <option value="COMPLETED">Completed</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
                name="startDate"
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    startDate: event.target.value,
                  }))
                }
                type="date"
                value={formValues.startDate}
              />

              <input
                className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
                name="endDate"
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    endDate: event.target.value,
                  }))
                }
                type="date"
                value={formValues.endDate}
              />
            </div>

            {formError ? (
              <p className="rounded-[1rem] bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {formError}
              </p>
            ) : null}

            <div className="flex flex-wrap gap-2">
              <button
                className="rounded-full bg-[var(--color-foreground)] px-4 py-2 text-sm font-semibold text-[var(--color-surface)] transition hover:opacity-90 disabled:opacity-60"
                disabled={isSaving}
                type="submit"
              >
                {isSaving ? "Saving..." : "Save changes"}
              </button>
              <button
                className="rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)]"
                onClick={resetForm}
                type="button"
              >
                Cancel
              </button>
            </div>
          </form>
        </DashboardCard>
      ) : null}
    </div>
  );
}
