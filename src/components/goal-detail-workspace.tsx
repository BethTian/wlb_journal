"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, ChevronDown, ChevronUp, Circle, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  createTaskAction,
  deleteTaskAction,
  toggleTaskAction,
  type TaskActionState,
  updateTaskTitleAction,
} from "@/app/todo/actions";
import { deleteGoalAction, saveGoalAction, type GoalActionState } from "@/app/goals/actions";
import { DashboardCard } from "@/components/dashboard-card";

type LinkedTask = {
  id: string;
  title: string;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  dueDate: string | null;
  subtasks: Array<{
    id: string;
    title: string;
    status: "TODO" | "IN_PROGRESS" | "DONE";
  }>;
};

type SubgoalItem = {
  id: string;
  title: string;
  description: string | null;
  category: "ACADEMIC" | "LIFE";
  status: "NOT_STARTED" | "ACTIVE" | "COMPLETED" | "PAUSED";
  targetDate: string | null;
  projectId: string | null;
  projectTitle: string | null;
  tasks: LinkedTask[];
};

type GoalDetailWorkspaceProps = {
  goal: {
    id: string;
    category: "ACADEMIC" | "LIFE";
    projectId: string | null;
    status: "NOT_STARTED" | "ACTIVE" | "COMPLETED" | "PAUSED";
  };
  subgoals: SubgoalItem[];
};

type SubgoalFormValues = {
  goalId: string;
  parentId: string;
  title: string;
  description: string;
  category: "ACADEMIC" | "LIFE";
  status: "NOT_STARTED" | "ACTIVE" | "COMPLETED" | "PAUSED";
  targetDate: string;
  projectId: string;
};

type TaskDraftValues = {
  title: string;
  dueDate: string;
  firstSubtask: string;
};

const statusLabels = {
  NOT_STARTED: "Not started",
  ACTIVE: "Active",
  COMPLETED: "Completed",
  PAUSED: "Paused",
} as const;

function blankSubgoalForm(goal: GoalDetailWorkspaceProps["goal"]): SubgoalFormValues {
  return {
    goalId: "",
    parentId: goal.id,
    title: "",
    description: "",
    category: goal.category,
    status: "NOT_STARTED",
    targetDate: "",
    projectId: goal.projectId ?? "",
  };
}

function blankTaskDraft(): TaskDraftValues {
  return {
    title: "",
    dueDate: "",
    firstSubtask: "",
  };
}

function toDateInputValue(value: string | null) {
  return value ? value.slice(0, 10) : "";
}

function TaskCheck({ checked, onClick }: { checked: boolean; onClick: () => void }) {
  return (
    <button className="shrink-0 text-[var(--color-accent)]" onClick={onClick} type="button">
      {checked ? (
        <CheckCircle2 size={18} className="text-[var(--color-accent)]" />
      ) : (
        <Circle size={18} className="text-[var(--color-muted)]" />
      )}
    </button>
  );
}

export function GoalDetailWorkspace({ goal, subgoals }: GoalDetailWorkspaceProps) {
  const router = useRouter();
  const [formValues, setFormValues] = useState<SubgoalFormValues>(blankSubgoalForm(goal));
  const [taskDrafts, setTaskDrafts] = useState<Record<string, TaskDraftValues>>({});
  const [collapsedSubgoals, setCollapsedSubgoals] = useState<Record<string, boolean>>({});
  const [editingSubgoalId, setEditingSubgoalId] = useState<string | null>(null);
  const [editingSubgoalTitle, setEditingSubgoalTitle] = useState("");
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTaskTitle, setEditingTaskTitle] = useState("");
  const [formError, setFormError] = useState<string | undefined>();
  const [taskErrors, setTaskErrors] = useState<Record<string, string | undefined>>({});
  const [isSaving, startSaveTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();
  const [isTaskSaving, startTaskSaveTransition] = useTransition();

  function resetForm() {
    setFormValues(blankSubgoalForm(goal));
    setFormError(undefined);
  }

  function editSubgoal(subgoal: SubgoalItem) {
    setFormValues({
      goalId: subgoal.id,
      parentId: goal.id,
      title: subgoal.title,
      description: subgoal.description ?? "",
      category: subgoal.category,
      status: subgoal.status,
      targetDate: toDateInputValue(subgoal.targetDate),
      projectId: subgoal.projectId ?? goal.projectId ?? "",
    });
    setFormError(undefined);
  }

  function startEditingSubgoalTitle(subgoalId: string, currentTitle: string) {
    setEditingSubgoalId(subgoalId);
    setEditingSubgoalTitle(currentTitle);
  }

  function saveEditedSubgoalTitle(subgoal: SubgoalItem) {
    const title = editingSubgoalTitle.trim();

    if (!editingSubgoalId || !title) {
      setEditingSubgoalId(null);
      setEditingSubgoalTitle("");
      return;
    }

    const formData = new FormData();
    formData.set("goalId", subgoal.id);
    formData.set("parentId", goal.id);
    formData.set("title", title);
    formData.set("description", subgoal.description ?? "");
    formData.set("category", subgoal.category);
    formData.set("status", subgoal.status);
    formData.set("targetDate", toDateInputValue(subgoal.targetDate));
    formData.set("projectId", subgoal.projectId ?? goal.projectId ?? "");

    startSaveTransition(async () => {
      const result: GoalActionState = await saveGoalAction({}, formData);

      if (result.error) {
        setFormError(result.error);
        return;
      }

      setEditingSubgoalId(null);
      setEditingSubgoalTitle("");
      setFormError(undefined);
      router.refresh();
    });
  }

  function handleSubmit(formData: FormData) {
    startSaveTransition(async () => {
      const result: GoalActionState = await saveGoalAction({}, formData);

      if (result.error) {
        setFormError(result.error);
        return;
      }

      resetForm();
      router.refresh();
    });
  }

  function handleDelete(subgoalId: string) {
    startDeleteTransition(async () => {
      await deleteGoalAction(subgoalId);
      if (formValues.goalId === subgoalId) {
        resetForm();
      }
      router.refresh();
    });
  }

  function toggleTask(taskId: string) {
    startDeleteTransition(async () => {
      await toggleTaskAction(taskId);
      router.refresh();
    });
  }

  function startEditingTask(taskId: string, currentTitle: string) {
    setEditingTaskId(taskId);
    setEditingTaskTitle(currentTitle);
  }

  function saveEditedTaskTitle() {
    const title = editingTaskTitle.trim();

    if (!editingTaskId || !title) {
      setEditingTaskId(null);
      setEditingTaskTitle("");
      return;
    }

    startDeleteTransition(async () => {
      await updateTaskTitleAction(editingTaskId, title);
      setEditingTaskId(null);
      setEditingTaskTitle("");
      router.refresh();
    });
  }

  function deleteTask(taskId: string) {
    startDeleteTransition(async () => {
      await deleteTaskAction(taskId);
      router.refresh();
    });
  }

  function toggleSubgoalCollapse(subgoalId: string) {
    setCollapsedSubgoals((current) => ({
      ...current,
      [subgoalId]: !current[subgoalId],
    }));
  }

  function updateTaskDraft(subgoalId: string, field: keyof TaskDraftValues, value: string) {
    setTaskDrafts((current) => ({
      ...current,
      [subgoalId]: {
        ...(current[subgoalId] ?? blankTaskDraft()),
        [field]: value,
      },
    }));
  }

  function handleCreateTask(subgoal: SubgoalItem) {
    const draft = taskDrafts[subgoal.id] ?? blankTaskDraft();
    const formData = new FormData();
    formData.set("title", draft.title);
    formData.set("category", subgoal.category);
    formData.set("projectId", subgoal.projectId ?? goal.projectId ?? "");
    formData.set("goalId", subgoal.id);
    formData.set("isDaily", "false");
    formData.set("dueDate", draft.dueDate);
    formData.set("firstSubtask", draft.firstSubtask);

    startTaskSaveTransition(async () => {
      const result: TaskActionState = await createTaskAction({}, formData);

      if (result.error) {
        setTaskErrors((current) => ({ ...current, [subgoal.id]: result.error }));
        return;
      }

      setTaskErrors((current) => ({ ...current, [subgoal.id]: undefined }));
      setTaskDrafts((current) => ({ ...current, [subgoal.id]: blankTaskDraft() }));
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <DashboardCard title="Small Goals" eyebrow="Break this goal into meaningful parts">
        <div className="space-y-4">
          <form action={handleSubmit} className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4">
            <input name="goalId" type="hidden" value={formValues.goalId} />
            <input name="parentId" type="hidden" value={formValues.parentId} />
            <input name="category" type="hidden" value={formValues.category} />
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
                placeholder="Small goal title"
                value={formValues.title}
              />

              <textarea
                className="min-h-20 w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm leading-7 text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
                name="description"
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                placeholder="Optional note"
                value={formValues.description}
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
                  name="status"
                  onChange={(event) =>
                    setFormValues((current) => ({
                      ...current,
                      status: event.target.value as SubgoalFormValues["status"],
                    }))
                  }
                  value={formValues.status}
                >
                  <option value="NOT_STARTED">Not started</option>
                  <option value="ACTIVE">Active</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="PAUSED">Paused</option>
                </select>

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
                  {isSaving ? "Saving..." : formValues.goalId ? "Save small goal" : "Add small goal"}
                </button>
                {formValues.goalId ? (
                  <button
                    className="rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)]"
                    onClick={resetForm}
                    type="button"
                  >
                    Cancel
                  </button>
                ) : null}
              </div>
            </div>
          </form>

          {subgoals.length > 0 ? (
            subgoals.map((subgoal) => {
              const draft = taskDrafts[subgoal.id] ?? blankTaskDraft();
              const isCollapsed = collapsedSubgoals[subgoal.id] ?? false;

              return (
                <article
                  key={subgoal.id}
                  className="rounded-[1.75rem] bg-[var(--color-card-alt)] px-5 py-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        {editingSubgoalId === subgoal.id ? (
                          <input
                            autoFocus
                            className="rounded-md border border-[var(--color-border)] bg-[var(--color-card)] px-2 py-1 text-sm font-semibold text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
                            onBlur={() => saveEditedSubgoalTitle(subgoal)}
                            onChange={(event) => setEditingSubgoalTitle(event.target.value)}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                event.preventDefault();
                                saveEditedSubgoalTitle(subgoal);
                              }
                            }}
                            value={editingSubgoalTitle}
                          />
                        ) : (
                          <button
                            className="text-left text-sm font-semibold text-[var(--color-foreground)] transition hover:text-[var(--color-accent)]"
                            onClick={() => startEditingSubgoalTitle(subgoal.id, subgoal.title)}
                            type="button"
                          >
                            {subgoal.title}
                          </button>
                        )}
                        <span className="rounded-full bg-[var(--color-card)] px-3 py-1 text-xs font-medium text-[var(--color-muted)]">
                          {statusLabels[subgoal.status]}
                        </span>
                      </div>
                      {subgoal.description ? (
                        <p className="mt-2 text-sm leading-7 text-[var(--color-muted)]">
                          {subgoal.description}
                        </p>
                      ) : null}
                      <p className="mt-3 text-xs font-medium text-[var(--color-muted)]">
                        {subgoal.tasks.length} linked long-term task{subgoal.tasks.length === 1 ? "" : "s"}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-muted)] transition hover:text-[var(--color-foreground)]"
                        onClick={() => toggleSubgoalCollapse(subgoal.id)}
                        type="button"
                      >
                        {isCollapsed ? <ChevronDown size={15} /> : <ChevronUp size={15} />}
                      </button>
                      <button
                        className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-muted)] transition hover:text-[var(--color-foreground)]"
                        onClick={() => editSubgoal(subgoal)}
                        type="button"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-muted)] transition hover:text-rose-600 disabled:opacity-60"
                        disabled={isDeleting}
                        onClick={() => handleDelete(subgoal.id)}
                        type="button"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  {!isCollapsed ? (
                    <div className="mt-5 space-y-3 rounded-[1.5rem] bg-[var(--color-card)] px-4 py-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
                          Linked Long-Term Tasks
                        </p>
                        {subgoal.targetDate ? (
                          <p className="text-xs font-medium text-[var(--color-muted)]">
                            Target · {new Date(subgoal.targetDate).toLocaleDateString()}
                          </p>
                        ) : null}
                      </div>

                      {subgoal.tasks.length > 0 ? (
                        <div className="space-y-3">
                          {subgoal.tasks.map((task) => (
                            <div
                              key={task.id}
                              className="rounded-[1.25rem] bg-[var(--color-card-alt)] px-4 py-4"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex min-w-0 flex-1 items-start gap-3">
                                  <TaskCheck
                                    checked={task.status === "DONE"}
                                    onClick={() => toggleTask(task.id)}
                                  />
                                  <div className="min-w-0">
                                    {editingTaskId === task.id ? (
                                      <input
                                        autoFocus
                                        className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-card)] px-2 py-1 text-sm font-semibold text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
                                        onBlur={saveEditedTaskTitle}
                                        onChange={(event) => setEditingTaskTitle(event.target.value)}
                                        onKeyDown={(event) => {
                                          if (event.key === "Enter") {
                                            event.preventDefault();
                                            saveEditedTaskTitle();
                                          }
                                        }}
                                        value={editingTaskTitle}
                                      />
                                    ) : (
                                      <button
                                        className={`text-left text-sm font-semibold ${
                                          task.status === "DONE"
                                            ? "text-[var(--color-muted)] line-through"
                                            : "text-[var(--color-foreground)]"
                                        }`}
                                        onClick={() => startEditingTask(task.id, task.title)}
                                        type="button"
                                      >
                                        {task.title}
                                      </button>
                                    )}
                                    <p className="mt-1 text-xs font-medium text-[var(--color-muted)]">
                                      {task.dueDate
                                        ? `Due ${new Date(task.dueDate).toLocaleDateString()}`
                                        : "No deadline yet"}
                                      {task.subtasks.length
                                        ? ` · ${task.subtasks.length} small task${task.subtasks.length === 1 ? "" : "s"}`
                                        : ""}
                                    </p>
                                  </div>
                                </div>

                                <button
                                  className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-muted)] transition hover:text-rose-600 disabled:opacity-60"
                                  disabled={isDeleting}
                                  onClick={() => deleteTask(task.id)}
                                  type="button"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>

                              {task.subtasks.length > 0 ? (
                                <div className="mt-3 space-y-2 pl-7">
                                  {task.subtasks.map((subtask) => (
                                    <div key={subtask.id} className="flex items-center gap-3 text-sm">
                                      <TaskCheck
                                        checked={subtask.status === "DONE"}
                                        onClick={() => toggleTask(subtask.id)}
                                      />
                                      <span
                                        className={
                                          subtask.status === "DONE"
                                            ? "text-[var(--color-muted)] line-through"
                                            : "text-[var(--color-foreground)]"
                                        }
                                      >
                                        {subtask.title}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm leading-7 text-[var(--color-muted)]">
                          No long-term tasks are connected yet. Add one below and it will also appear in the Tasks page.
                        </p>
                      )}

                      <div className="grid gap-3 rounded-[1.25rem] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-4">
                        <input
                          className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
                          onChange={(event) => updateTaskDraft(subgoal.id, "title", event.target.value)}
                          placeholder="Add a long-term task under this small goal"
                          value={draft.title}
                        />
                        <div className="grid gap-3 sm:grid-cols-2">
                          <input
                            className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
                            onChange={(event) => updateTaskDraft(subgoal.id, "dueDate", event.target.value)}
                            type="date"
                            value={draft.dueDate}
                          />
                          <input
                            className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
                            onChange={(event) =>
                              updateTaskDraft(subgoal.id, "firstSubtask", event.target.value)
                            }
                            placeholder="Optional first small task"
                            value={draft.firstSubtask}
                          />
                        </div>

                        {taskErrors[subgoal.id] ? (
                          <p className="rounded-[1rem] bg-rose-50 px-4 py-3 text-sm text-rose-700">
                            {taskErrors[subgoal.id]}
                          </p>
                        ) : null}

                        <div className="flex justify-start">
                          <button
                            className="inline-flex items-center gap-2 rounded-full bg-[var(--color-foreground)] px-4 py-2 text-sm font-semibold text-[var(--color-surface)] transition hover:opacity-90 disabled:opacity-60"
                            disabled={isTaskSaving}
                            onClick={() => handleCreateTask(subgoal)}
                            type="button"
                          >
                            <Plus size={16} />
                            {isTaskSaving ? "Saving..." : "Add long-term task"}
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-5 rounded-[1.5rem] bg-[var(--color-card)] px-4 py-4 text-sm leading-7 text-[var(--color-muted)]">
                      This small goal is collapsed. Open it to see or add linked long-term tasks.
                    </div>
                  )}
                </article>
              );
            })
          ) : (
            <div className="rounded-[1.75rem] bg-[var(--color-card-alt)] px-5 py-5 text-sm leading-7 text-[var(--color-muted)]">
              No small goals yet. Add one here first, then you can connect long-term tasks directly underneath it.
            </div>
          )}
        </div>
      </DashboardCard>
    </div>
  );
}
