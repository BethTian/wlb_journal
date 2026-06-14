"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ArrowLeft, Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import { saveGoalAction, type GoalActionState } from "@/app/goals/actions";
import { DashboardCard } from "@/components/dashboard-card";
import { PageHeader } from "@/components/page-header";

type GoalDetailHeaderProps = {
  goal: {
    id: string;
    title: string;
    description: string | null;
    category: "ACADEMIC" | "LIFE";
    status: "NOT_STARTED" | "ACTIVE" | "COMPLETED" | "PAUSED";
    targetDate: string | null;
    projectId: string | null;
  };
  projects: Array<{
    id: string;
    title: string;
    category: "ACADEMIC" | "LIFE";
  }>;
  subgoalCount: number;
  linkedTaskCount: number;
};

type GoalFormValues = {
  goalId: string;
  parentId: string;
  title: string;
  description: string;
  category: "ACADEMIC" | "LIFE";
  status: "NOT_STARTED" | "ACTIVE" | "COMPLETED" | "PAUSED";
  targetDate: string;
  projectId: string;
};

const statusLabels = {
  NOT_STARTED: "Not started",
  ACTIVE: "Active",
  COMPLETED: "Completed",
  PAUSED: "Paused",
} as const;

function toDateInputValue(value: string | null) {
  return value ? value.slice(0, 10) : "";
}

function buildInitialValues(goal: GoalDetailHeaderProps["goal"]): GoalFormValues {
  return {
    goalId: goal.id,
    parentId: "",
    title: goal.title,
    description: goal.description ?? "",
    category: goal.category,
    status: goal.status,
    targetDate: toDateInputValue(goal.targetDate),
    projectId: goal.projectId ?? "",
  };
}

export function GoalDetailHeader({
  goal,
  projects,
  subgoalCount,
  linkedTaskCount,
}: GoalDetailHeaderProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [formValues, setFormValues] = useState<GoalFormValues>(buildInitialValues(goal));
  const [formError, setFormError] = useState<string | undefined>();
  const [isSaving, startSaveTransition] = useTransition();

  const categoryProjects = projects.filter((project) => project.category === formValues.category);

  function resetForm() {
    setFormValues(buildInitialValues(goal));
    setFormError(undefined);
    setIsEditing(false);
  }

  function handleSubmit(formData: FormData) {
    startSaveTransition(async () => {
      const result: GoalActionState = await saveGoalAction({}, formData);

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
        badge={`${goal.category === "ACADEMIC" ? "Academic" : "Life"} goal`}
        title={goal.title}
        description={
          goal.description ||
          "This goal now has its own detail page, so the main list can stay much lighter."
        }
        actions={
          <div className="flex flex-wrap gap-3">
            <button
              className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)] transition hover:bg-[var(--color-card-alt)]"
              onClick={() => {
                setFormValues(buildInitialValues(goal));
                setFormError(undefined);
                setIsEditing((current) => !current);
              }}
              type="button"
            >
              <Pencil size={16} />
              {isEditing ? "Close edit" : "Edit goal"}
            </button>

            <Link
              className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)] transition hover:bg-[var(--color-border)]"
              href="/goals"
            >
              <ArrowLeft size={16} />
              Back to goals
            </Link>
          </div>
        }
        stats={[
          { label: "Status", value: statusLabels[goal.status] },
          { label: "Small goals", value: `${subgoalCount} linked` },
          { label: "Long-term tasks", value: `${linkedTaskCount} linked` },
        ]}
      />

      {isEditing ? (
        <DashboardCard title="Edit Goal" eyebrow="Update this direction">
          <form action={handleSubmit} className="space-y-4">
            <input name="goalId" type="hidden" value={formValues.goalId} />
            <input name="parentId" type="hidden" value={formValues.parentId} />

            <input
              className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
              name="title"
              onChange={(event) =>
                setFormValues((current) => ({
                  ...current,
                  title: event.target.value,
                }))
              }
              placeholder="Goal title"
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
              placeholder="What does this goal mean to you?"
              value={formValues.description}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <select
                className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
                name="category"
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    category: event.target.value as GoalFormValues["category"],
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
                    status: event.target.value as GoalFormValues["status"],
                  }))
                }
                value={formValues.status}
              >
                <option value="NOT_STARTED">Not started</option>
                <option value="ACTIVE">Active</option>
                <option value="COMPLETED">Completed</option>
                <option value="PAUSED">Paused</option>
              </select>
            </div>

            <input
              className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
              name="targetDate"
              onChange={(event) =>
                setFormValues((current) => ({
                  ...current,
                  targetDate: event.target.value,
                }))
              }
              type="date"
              value={formValues.targetDate}
            />

            <select
              className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
              name="projectId"
              onChange={(event) =>
                setFormValues((current) => ({
                  ...current,
                  projectId: event.target.value,
                }))
              }
              value={formValues.projectId}
            >
              <option value="">No project</option>
              {categoryProjects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.title}
                </option>
              ))}
            </select>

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
