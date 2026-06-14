"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { Plus, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { saveGoalAction, type GoalActionState } from "@/app/goals/actions";
import { DashboardCard } from "@/components/dashboard-card";

type GoalItem = {
  id: string;
  title: string;
  description: string | null;
  category: "LIFE" | "ACADEMIC";
  status: "NOT_STARTED" | "ACTIVE" | "COMPLETED" | "PAUSED";
  targetDate: string | null;
  projectId: string | null;
  projectTitle: string | null;
  subgoals: Array<{
    id: string;
    title: string;
    description: string | null;
    category: "LIFE" | "ACADEMIC";
    status: "NOT_STARTED" | "ACTIVE" | "COMPLETED" | "PAUSED";
    targetDate: string | null;
    projectId: string | null;
    projectTitle: string | null;
  }>;
};

type GoalProject = {
  id: string;
  title: string;
  category: "LIFE" | "ACADEMIC";
};

type GoalsBoardProps = {
  goals: GoalItem[];
  projects: GoalProject[];
};

type GoalFormValues = {
  goalId: string;
  parentId: string;
  title: string;
  description: string;
  category: "LIFE" | "ACADEMIC";
  status: "NOT_STARTED" | "ACTIVE" | "COMPLETED" | "PAUSED";
  targetDate: string;
  projectId: string;
};

function blankForm(): GoalFormValues {
  return {
    goalId: "",
    parentId: "",
    title: "",
    description: "",
    category: "ACADEMIC",
    status: "NOT_STARTED",
    targetDate: "",
    projectId: "",
  };
}

function GoalForm({
  formValues,
  formError,
  isSaving,
  projects,
  onCancel,
  onChange,
  onSubmit,
}: {
  formValues: GoalFormValues;
  formError?: string;
  isSaving: boolean;
  projects: GoalProject[];
  onCancel: () => void;
  onChange: (field: keyof GoalFormValues, value: string) => void;
  onSubmit: (formData: FormData) => void;
}) {
  function preventAccidentalSubmit(event: React.KeyboardEvent<HTMLInputElement | HTMLSelectElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
    }
  }

  const categoryProjects = projects.filter((project) => project.category === formValues.category);

  return (
    <form action={onSubmit} className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4">
      <input name="goalId" type="hidden" value={formValues.goalId} />
      <input name="parentId" type="hidden" value={formValues.parentId} />
      <input name="category" type="hidden" value={formValues.category} />

      <div className="space-y-3">
        <input
          className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
          name="title"
          onChange={(event) => onChange("title", event.target.value)}
          onKeyDown={preventAccidentalSubmit}
          placeholder="Goal title"
          value={formValues.title}
        />

        <textarea
          className="min-h-24 w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm leading-7 text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
          name="description"
          onChange={(event) => onChange("description", event.target.value)}
          placeholder="What does this goal mean to you?"
          value={formValues.description}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <select
            className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
            name="status"
            onChange={(event) => onChange("status", event.target.value)}
            onKeyDown={preventAccidentalSubmit}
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
          onChange={(event) => onChange("targetDate", event.target.value)}
          onKeyDown={preventAccidentalSubmit}
          type="date"
          value={formValues.targetDate}
        />

        <select
          className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
          name="projectId"
          onChange={(event) => onChange("projectId", event.target.value)}
          onKeyDown={preventAccidentalSubmit}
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
          <p className="rounded-[1rem] bg-rose-50 px-4 py-3 text-sm text-rose-700">{formError}</p>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <button
            className="inline-flex items-center gap-2 rounded-full bg-[var(--color-foreground)] px-4 py-2 text-sm font-semibold text-[var(--color-surface)] transition hover:opacity-90 disabled:opacity-60"
            disabled={isSaving}
            type="submit"
          >
            <Plus size={16} />
            {isSaving ? "Saving..." : "Save goal"}
          </button>
          <button
            className="rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)]"
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
}

export function GoalsBoard({ goals, projects }: GoalsBoardProps) {
  const router = useRouter();
  const [isSaving, startSaveTransition] = useTransition();
  const [activeFormCategory, setActiveFormCategory] = useState<"ACADEMIC" | "LIFE" | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    GoalFormValues["status"] | "ALL"
  >("ALL");
  const [formValues, setFormValues] = useState<GoalFormValues>(blankForm());
  const [formError, setFormError] = useState<string | undefined>();

  const visibleGoals = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return goals.filter((goal) => {
      if (statusFilter !== "ALL" && goal.status !== statusFilter) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const haystacks = [
        goal.title,
        goal.description ?? "",
        goal.projectTitle ?? "",
      ];

      return haystacks.some((value) => value.toLowerCase().includes(normalizedQuery));
    });
  }, [goals, searchQuery, statusFilter]);

  const academicGoals = useMemo(
    () => visibleGoals.filter((goal) => goal.category === "ACADEMIC"),
    [visibleGoals],
  );
  const lifeGoals = useMemo(
    () => visibleGoals.filter((goal) => goal.category === "LIFE"),
    [visibleGoals],
  );

  function resetForm() {
    setActiveFormCategory(null);
    setFormValues(blankForm());
    setFormError(undefined);
  }

  function handleSubmit(formData: FormData) {
    startSaveTransition(async () => {
      const result: GoalActionState = await saveGoalAction({}, formData);

      if (result.error) {
        setFormError(result.error);
        return;
      }

      setSearchQuery("");
      resetForm();
      router.refresh();
    });
  }

  function changeField(field: keyof GoalFormValues, value: string) {
    setFormValues((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function openCreateForm(category: "ACADEMIC" | "LIFE") {
    setActiveFormCategory(category);
    setFormValues({
      ...blankForm(),
      category,
    });
    setFormError(undefined);
  }

  return (
    <div className="space-y-6">
      <DashboardCard title="Goal Filters" eyebrow="Search and status">
        <div className="grid gap-3 lg:grid-cols-[1.2fr_0.7fr]">
        <div className="relative">
          <Search
            size={16}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-muted)]"
          />
          <input
            className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card-alt)] py-3 pl-11 pr-4 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search goals"
            value={searchQuery}
          />
        </div>
          <select
            className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
            onChange={(event) =>
              setStatusFilter(event.target.value as GoalFormValues["status"] | "ALL")
            }
            value={statusFilter}
          >
            <option value="ALL">All statuses</option>
            <option value="NOT_STARTED">Not started</option>
            <option value="ACTIVE">Active</option>
            <option value="COMPLETED">Completed</option>
            <option value="PAUSED">Paused</option>
          </select>
        </div>
      </DashboardCard>

      <div className="grid gap-6 xl:grid-cols-2">
        <DashboardCard
          title="Academic Goals"
          eyebrow="Research and study"
          actions={
            <button
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-card-alt)] text-[var(--color-foreground)] transition hover:bg-[var(--color-border)]"
              onClick={() => openCreateForm("ACADEMIC")}
              type="button"
            >
              <Plus size={16} />
            </button>
          }
        >
          <div className="space-y-4">
            {activeFormCategory === "ACADEMIC" ? (
              <GoalForm
                formError={formError}
                formValues={formValues}
                isSaving={isSaving}
                onCancel={resetForm}
                onChange={changeField}
                onSubmit={handleSubmit}
                projects={projects}
              />
            ) : null}

            {academicGoals.length > 0 ? (
              <div className="space-y-3">
                {academicGoals.map((goal) => (
                  <article
                    key={goal.id}
                    className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-5 py-5"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <Link className="min-w-0 flex-1" href={`/goals/${goal.id}`}>
                        <p className="truncate text-base font-semibold text-[var(--color-foreground)] underline-offset-4 hover:underline">
                          {goal.title}
                        </p>
                      </Link>
                      <p className="shrink-0 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                        {goal.status.replaceAll("_", " ")}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-5 py-5 text-sm leading-7 text-[var(--color-muted)]">
                No academic goals match this view yet.
              </div>
            )}
          </div>
        </DashboardCard>

        <DashboardCard
          title="Life Goals"
          eyebrow="Balance and wellbeing"
          actions={
            <button
              className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-card-alt)] text-[var(--color-foreground)] transition hover:bg-[var(--color-border)]"
              onClick={() => openCreateForm("LIFE")}
              type="button"
            >
              <Plus size={16} />
            </button>
          }
        >
          <div className="space-y-4">
            {activeFormCategory === "LIFE" ? (
              <GoalForm
                formError={formError}
                formValues={formValues}
                isSaving={isSaving}
                onCancel={resetForm}
                onChange={changeField}
                onSubmit={handleSubmit}
                projects={projects}
              />
            ) : null}

            {lifeGoals.length > 0 ? (
              <div className="space-y-3">
                {lifeGoals.map((goal) => (
                  <article
                    key={goal.id}
                    className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-5 py-5"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <Link className="min-w-0 flex-1" href={`/goals/${goal.id}`}>
                        <p className="truncate text-base font-semibold text-[var(--color-foreground)] underline-offset-4 hover:underline">
                          {goal.title}
                        </p>
                      </Link>
                      <p className="shrink-0 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-accent)]">
                        {goal.status.replaceAll("_", " ")}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-5 py-5 text-sm leading-7 text-[var(--color-muted)]">
                No life goals match this view yet.
              </div>
            )}
          </div>
        </DashboardCard>
      </div>
    </div>
  );
}
