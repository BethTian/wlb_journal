"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { DashboardCard } from "@/components/dashboard-card";
import {
  deleteProjectAction,
  saveProjectAction,
  type ProjectActionState,
} from "@/app/projects/actions";

type ProjectItem = {
  id: string;
  title: string;
  description: string | null;
  category: "LIFE" | "ACADEMIC";
  status: "ACTIVE" | "ON_HOLD" | "COMPLETED" | "ARCHIVED";
  startDate: string | null;
  endDate: string | null;
  goalCount: number;
  journalCount: number;
  taskCount: number;
};

type UnlinkedGoal = {
  id: string;
  title: string;
  status: "NOT_STARTED" | "ACTIVE" | "COMPLETED" | "PAUSED";
  category: "LIFE" | "ACADEMIC";
  targetDate: string | null;
};

type ProjectsBoardProps = {
  projects: ProjectItem[];
  unlinkedGoals: UnlinkedGoal[];
  academicProjectsCount: number;
  lifeProjectsCount: number;
};

type ProjectFormValues = {
  projectId: string;
  title: string;
  description: string;
  category: "LIFE" | "ACADEMIC";
  status: "ACTIVE" | "ON_HOLD" | "COMPLETED" | "ARCHIVED";
  startDate: string;
  endDate: string;
};

const projectStatusLabel = {
  ACTIVE: "Active",
  ON_HOLD: "On hold",
  COMPLETED: "Completed",
  ARCHIVED: "Archived",
} as const;

const goalStatusLabel = {
  NOT_STARTED: "Not started",
  ACTIVE: "Active",
  COMPLETED: "Completed",
  PAUSED: "Paused",
} as const;

function blankProjectForm(): ProjectFormValues {
  return {
    projectId: "",
    title: "",
    description: "",
    category: "ACADEMIC",
    status: "ACTIVE",
    startDate: "",
    endDate: "",
  };
}

function toDateInputValue(value: string | null) {
  return value ? value.slice(0, 10) : "";
}

export function ProjectsBoard({
  projects,
  unlinkedGoals,
  academicProjectsCount,
  lifeProjectsCount,
}: ProjectsBoardProps) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [formValues, setFormValues] = useState<ProjectFormValues>(blankProjectForm());
  const [formError, setFormError] = useState<string | undefined>();
  const [isSaving, startSaveTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();

  function resetForm() {
    setFormValues(blankProjectForm());
    setFormError(undefined);
    setShowForm(false);
  }

  function editProject(project: ProjectItem) {
    setFormValues({
      projectId: project.id,
      title: project.title,
      description: project.description ?? "",
      category: project.category,
      status: project.status,
      startDate: toDateInputValue(project.startDate),
      endDate: toDateInputValue(project.endDate),
    });
    setFormError(undefined);
    setShowForm(true);
  }

  function handleSubmit(formData: FormData) {
    startSaveTransition(async () => {
      const result: ProjectActionState = await saveProjectAction({}, formData);

      if (result.error) {
        setFormError(result.error);
        return;
      }

      resetForm();
      router.refresh();
    });
  }

  function handleDelete(projectId: string) {
    startDeleteTransition(async () => {
      await deleteProjectAction(projectId);
      if (formValues.projectId === projectId) {
        resetForm();
      }
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      <DashboardCard
        title="Project List"
        eyebrow="Connected workspaces"
        actions={
          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-card-alt)] text-[var(--color-foreground)] transition hover:bg-[var(--color-border)]"
            onClick={() => {
              setFormValues(blankProjectForm());
              setFormError(undefined);
              setShowForm((current) => !current);
            }}
            type="button"
          >
            <Plus size={16} />
          </button>
        }
      >
        <div className="space-y-4">
          {showForm ? (
            <form
              action={handleSubmit}
              className="rounded-[1.75rem] bg-[var(--color-card-alt)] px-5 py-5"
            >
              <input name="projectId" type="hidden" value={formValues.projectId} />

              <div className="space-y-3">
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
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--color-foreground)] px-4 py-2 text-sm font-semibold text-[var(--color-surface)] transition hover:opacity-90 disabled:opacity-60"
                    disabled={isSaving}
                    type="submit"
                  >
                    <Plus size={16} />
                    {isSaving ? "Saving..." : formValues.projectId ? "Save changes" : "Save project"}
                  </button>
                  <button
                    className="rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)]"
                    onClick={resetForm}
                    type="button"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </form>
          ) : null}

          {projects.length > 0 ? (
            projects.map((project) => (
              <article
                key={project.id}
                className="rounded-[1.75rem] bg-[var(--color-card-alt)] px-5 py-5 transition hover:bg-[var(--color-border)]/70"
              >
                <div className="flex items-start justify-between gap-4">
                  <Link
                    className="min-w-0 flex-1 space-y-2"
                    href={`/projects/${project.id}`}
                  >
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                      <span>{project.category === "ACADEMIC" ? "Academic" : "Life"}</span>
                      <span className="text-[var(--color-muted)]">·</span>
                      <span>{projectStatusLabel[project.status]}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-[var(--color-foreground)] underline-offset-4 hover:underline">
                      {project.title}
                    </h3>

                    <div className="flex flex-wrap gap-2 pt-2">
                      <span className="rounded-full bg-[var(--color-card)] px-3 py-1 text-xs font-semibold text-[var(--color-muted)]">
                        {project.goalCount} goals
                      </span>
                      <span className="rounded-full bg-[var(--color-card)] px-3 py-1 text-xs font-semibold text-[var(--color-muted)]">
                        {project.journalCount} journal entries
                      </span>
                      <span className="rounded-full bg-[var(--color-card)] px-3 py-1 text-xs font-semibold text-[var(--color-muted)]">
                        {project.taskCount} tasks
                      </span>
                    </div>
                  </Link>

                  <div className="flex gap-2">
                    <button
                      className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-muted)] transition hover:text-[var(--color-foreground)]"
                      onClick={() => editProject(project)}
                      type="button"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-muted)] transition hover:text-rose-600 disabled:opacity-60"
                      disabled={isDeleting}
                      onClick={() => handleDelete(project.id)}
                      type="button"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="rounded-[1.75rem] bg-[var(--color-card-alt)] px-5 py-5 text-sm leading-7 text-[var(--color-muted)]">
              You don’t have any projects yet. Create one to start connecting goals, journal
              entries, and later your calendar and task data too.
            </div>
          )}
        </div>
      </DashboardCard>

      <div className="space-y-6">
        <DashboardCard title="Project Balance" eyebrow="Life + academic">
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm font-medium text-[var(--color-foreground)]">Academic projects</p>
                <span className="text-sm font-semibold text-[var(--color-accent)]">
                  {academicProjectsCount}
                </span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-[rgba(31,41,55,0.08)]">
                <div
                  className="h-2 rounded-full bg-[var(--color-accent)]"
                  style={{
                    width: `${projects.length > 0 ? (academicProjectsCount / projects.length) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm font-medium text-[var(--color-foreground)]">Life projects</p>
                <span className="text-sm font-semibold text-[var(--color-accent)]">
                  {lifeProjectsCount}
                </span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-[rgba(31,41,55,0.08)]">
                <div
                  className="h-2 rounded-full bg-[var(--color-accent)]"
                  style={{
                    width: `${projects.length > 0 ? (lifeProjectsCount / projects.length) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </DashboardCard>

        <DashboardCard title="Goals Not Tied to a Project Yet" eyebrow="Still standalone">
          <div className="space-y-3">
            {unlinkedGoals.length > 0 ? (
              unlinkedGoals.map((goal) => (
                <div key={goal.id} className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                    <span>{goal.category === "ACADEMIC" ? "Academic" : "Life"}</span>
                    <span className="text-[var(--color-muted)]">·</span>
                    <span>{goalStatusLabel[goal.status]}</span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-[var(--color-foreground)]">
                    {goal.title}
                  </p>
                  {goal.targetDate ? (
                    <p className="mt-1 text-xs text-[var(--color-muted)]">
                      Target {new Date(goal.targetDate).toLocaleDateString()}
                    </p>
                  ) : null}
                </div>
              ))
            ) : (
              <div className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4 text-sm leading-7 text-[var(--color-muted)]">
                Every current goal is already connected to a project.
              </div>
            )}
          </div>
        </DashboardCard>
      </div>
    </div>
  );
}
