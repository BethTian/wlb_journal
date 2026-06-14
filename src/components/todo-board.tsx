"use client";

import { useMemo, useState, useTransition } from "react";
import { CheckCircle2, Circle, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { DashboardCard } from "@/components/dashboard-card";
import {
  addSubtaskAction,
  createTaskAction,
  deleteTaskAction,
  toggleTaskAction,
  type TaskActionState,
  updateTaskTitleAction,
} from "@/app/todo/actions";

type ProjectOption = {
  id: string;
  title: string;
  category: "LIFE" | "ACADEMIC";
};

type TodoTask = {
  id: string;
  title: string;
  category: "LIFE" | "ACADEMIC";
  status: "TODO" | "IN_PROGRESS" | "DONE";
  isDaily: boolean;
  dueDate: string | null;
  projectId: string | null;
  projectTitle: string | null;
  goalTitle: string | null;
  subtasks: Array<{
    id: string;
    title: string;
    status: "TODO" | "IN_PROGRESS" | "DONE";
  }>;
};

type TodoBoardProps = {
  dailyTasks: TodoTask[];
  longTermTasks: TodoTask[];
  projects: ProjectOption[];
};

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

function sortDaily(tasks: TodoTask[]) {
  return [...tasks].sort((a, b) => Number(a.status === "DONE") - Number(b.status === "DONE"));
}

export function TodoBoard({ dailyTasks, longTermTasks, projects }: TodoBoardProps) {
  const router = useRouter();
  const [showDailyCreatePanel, setShowDailyCreatePanel] = useState(false);
  const [showLongTermCreatePanel, setShowLongTermCreatePanel] = useState(false);
  const [newDailyTitle, setNewDailyTitle] = useState("");
  const [newDailyCategory, setNewDailyCategory] = useState<"ACADEMIC" | "LIFE">("ACADEMIC");
  const [newDailyProjectId, setNewDailyProjectId] = useState("");
  const [newLongTermTitle, setNewLongTermTitle] = useState("");
  const [newLongTermCategory, setNewLongTermCategory] = useState<"ACADEMIC" | "LIFE">("ACADEMIC");
  const [newLongTermProjectId, setNewLongTermProjectId] = useState("");
  const [newDeadline, setNewDeadline] = useState("");
  const [newFirstSubtask, setNewFirstSubtask] = useState("");
  const [customSubtaskDrafts, setCustomSubtaskDrafts] = useState<Record<string, string>>({});
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTaskTitle, setEditingTaskTitle] = useState("");
  const [formError, setFormError] = useState<string | undefined>();
  const [subtaskErrors, setSubtaskErrors] = useState<Record<string, string | undefined>>({});
  const [isSaving, startSaveTransition] = useTransition();
  const [, startMutatingTransition] = useTransition();

  const sortedDailyTasks = useMemo(() => sortDaily(dailyTasks), [dailyTasks]);

  const dailyProjectOptions = projects.filter(
    (project) => project.category === newDailyCategory,
  );
  const longProjectOptions = projects.filter(
    (project) => project.category === newLongTermCategory,
  );

  function resetDailyCreateForm() {
    setNewDailyTitle("");
    setNewDailyCategory("ACADEMIC");
    setNewDailyProjectId("");
    setFormError(undefined);
  }

  function resetLongTermCreateForm() {
    setNewLongTermTitle("");
    setNewLongTermCategory("ACADEMIC");
    setNewLongTermProjectId("");
    setNewDeadline("");
    setNewFirstSubtask("");
    setFormError(undefined);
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

    startMutatingTransition(async () => {
      await updateTaskTitleAction(editingTaskId, title);
      setEditingTaskId(null);
      setEditingTaskTitle("");
      router.refresh();
    });
  }

  function toggleTask(taskId: string) {
    startMutatingTransition(async () => {
      await toggleTaskAction(taskId);
      router.refresh();
    });
  }

  function deleteTask(taskId: string) {
    startMutatingTransition(async () => {
      await deleteTaskAction(taskId);
      if (editingTaskId === taskId) {
        setEditingTaskId(null);
        setEditingTaskTitle("");
      }
      router.refresh();
    });
  }

  function handleCreateDailyTask() {
    const formData = new FormData();
    formData.set("title", newDailyTitle);
    formData.set("category", newDailyCategory);
    formData.set("projectId", newDailyProjectId);
    formData.set("isDaily", "true");

    startSaveTransition(async () => {
      const result: TaskActionState = await createTaskAction({}, formData);

      if (result.error) {
        setFormError(result.error);
        return;
      }

      resetDailyCreateForm();
      setShowDailyCreatePanel(false);
      router.refresh();
    });
  }

  function handleCreateLongTermTask() {
    const formData = new FormData();
    formData.set("title", newLongTermTitle);
    formData.set("category", newLongTermCategory);
    formData.set("projectId", newLongTermProjectId);
    formData.set("isDaily", "false");
    formData.set("dueDate", newDeadline);
    formData.set("firstSubtask", newFirstSubtask);

    startSaveTransition(async () => {
      const result: TaskActionState = await createTaskAction({}, formData);

      if (result.error) {
        setFormError(result.error);
        return;
      }

      resetLongTermCreateForm();
      setShowLongTermCreatePanel(false);
      router.refresh();
    });
  }

  function handleAddSubtask(parentId: string) {
    const formData = new FormData();
    formData.set("parentId", parentId);
    formData.set("title", customSubtaskDrafts[parentId] ?? "");

    startSaveTransition(async () => {
      const result: TaskActionState = await addSubtaskAction({}, formData);

      if (result.error) {
        setSubtaskErrors((current) => ({ ...current, [parentId]: result.error }));
        return;
      }

      setSubtaskErrors((current) => ({ ...current, [parentId]: undefined }));
      setCustomSubtaskDrafts((current) => ({ ...current, [parentId]: "" }));
      router.refresh();
    });
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_1fr]">
      <DashboardCard
        title="Daily Tasks"
        eyebrow="Short-term"
        actions={
          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-card-alt)] text-[var(--color-foreground)] transition hover:bg-[var(--color-border)]"
            onClick={() => setShowDailyCreatePanel((current) => !current)}
            type="button"
          >
            <Plus size={16} />
          </button>
        }
      >
        <div className="space-y-3">
          {showDailyCreatePanel ? (
            <div className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4">
              <div className="flex flex-col gap-3">
                <input
                  className="flex-1 rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
                  onChange={(event) => setNewDailyTitle(event.target.value)}
                  placeholder="Add a short-term task"
                  value={newDailyTitle}
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <select
                    className="rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
                    onChange={(event) => {
                      setNewDailyCategory(event.target.value as "ACADEMIC" | "LIFE");
                      setNewDailyProjectId("");
                    }}
                    value={newDailyCategory}
                  >
                    <option value="ACADEMIC">Academic</option>
                    <option value="LIFE">Life</option>
                  </select>
                  <select
                    className="rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
                    onChange={(event) => setNewDailyProjectId(event.target.value)}
                    value={newDailyProjectId}
                  >
                    <option value="">No project</option>
                    {dailyProjectOptions.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.title}
                      </option>
                    ))}
                  </select>
                </div>
                {formError ? (
                  <p className="rounded-[1rem] bg-rose-50 px-4 py-3 text-sm text-rose-700">
                    {formError}
                  </p>
                ) : null}
                <div className="flex gap-2">
                  <button
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--color-foreground)] px-4 py-2 text-sm font-semibold text-[var(--color-surface)]"
                    disabled={isSaving}
                    onClick={handleCreateDailyTask}
                    type="button"
                  >
                    <Plus size={16} />
                    {isSaving ? "Saving..." : "Add"}
                  </button>
                  <button
                    className="rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)]"
                    onClick={() => {
                      resetDailyCreateForm();
                      setShowDailyCreatePanel(false);
                    }}
                    type="button"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {sortedDailyTasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between gap-3 rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4"
            >
              <div className="flex items-center gap-3">
                <TaskCheck checked={task.status === "DONE"} onClick={() => toggleTask(task.id)} />
                <div>
                  {editingTaskId === task.id ? (
                    <input
                      autoFocus
                      className="rounded-md border border-[var(--color-border)] bg-[var(--color-card)] px-2 py-1 text-sm font-semibold text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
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
                    {task.category === "ACADEMIC" ? "Academic" : "Life"}
                    {task.projectTitle ? ` · Project · ${task.projectTitle}` : ""}
                    {task.goalTitle ? ` · Goal · ${task.goalTitle}` : ""}
                  </p>
                </div>
              </div>

              <button
                className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-muted)] transition hover:text-rose-600"
                onClick={() => deleteTask(task.id)}
                type="button"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      </DashboardCard>

      <DashboardCard
        title="Long-Term Tasks"
        eyebrow="Big tasks + small tasks"
        actions={
          <button
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-card-alt)] text-[var(--color-foreground)] transition hover:bg-[var(--color-border)]"
            onClick={() => setShowLongTermCreatePanel((current) => !current)}
            type="button"
          >
            <Plus size={16} />
          </button>
        }
      >
        <div className="space-y-4">
          {showLongTermCreatePanel ? (
            <div className="grid gap-3 rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4">
              <input
                className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
                onChange={(event) => setNewLongTermTitle(event.target.value)}
                placeholder="Add a long-term task"
                value={newLongTermTitle}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
                  onChange={(event) => {
                    setNewLongTermCategory(event.target.value as "ACADEMIC" | "LIFE");
                    setNewLongTermProjectId("");
                  }}
                  value={newLongTermCategory}
                >
                  <option value="ACADEMIC">Academic</option>
                  <option value="LIFE">Life</option>
                </select>
                <input
                  className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
                  onChange={(event) => setNewDeadline(event.target.value)}
                  type="date"
                  value={newDeadline}
                />
              </div>
              <select
                className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
                onChange={(event) => setNewLongTermProjectId(event.target.value)}
                value={newLongTermProjectId}
              >
                <option value="">No project</option>
                {longProjectOptions.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.title}
                  </option>
                ))}
              </select>
              <input
                className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
                onChange={(event) => setNewFirstSubtask(event.target.value)}
                placeholder="First small task"
                value={newFirstSubtask}
              />
              {formError ? (
                <p className="rounded-[1rem] bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {formError}
                </p>
              ) : null}
              <div className="flex gap-2">
                <button
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--color-foreground)] px-4 py-2 text-sm font-semibold text-[var(--color-surface)]"
                  disabled={isSaving}
                  onClick={handleCreateLongTermTask}
                  type="button"
                >
                  <Plus size={16} />
                  {isSaving ? "Saving..." : "Add"}
                </button>
                <button
                  className="rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)]"
                  onClick={() => {
                    resetLongTermCreateForm();
                    setShowLongTermCreatePanel(false);
                  }}
                  type="button"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : null}

          {longTermTasks.map((task) => (
            <div key={task.id} className="rounded-[1.75rem] bg-[var(--color-card-alt)] px-4 py-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <TaskCheck checked={task.status === "DONE"} onClick={() => toggleTask(task.id)} />
                  <div>
                    {editingTaskId === task.id ? (
                      <input
                        autoFocus
                        className="rounded-md border border-[var(--color-border)] bg-[var(--color-card)] px-2 py-1 text-sm font-semibold text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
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
                      {task.category === "ACADEMIC" ? "Academic" : "Life"}
                      {task.dueDate ? ` · ${new Date(task.dueDate).toLocaleDateString()}` : ""}
                      {task.projectTitle ? ` · Project · ${task.projectTitle}` : ""}
                      {task.goalTitle ? ` · Goal · ${task.goalTitle}` : ""}
                    </p>
                  </div>
                </div>
                <button
                  className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-muted)] transition hover:text-rose-600"
                  onClick={() => deleteTask(task.id)}
                  type="button"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <div className="mt-4 space-y-3 pl-7">
                {task.subtasks.map((subtask) => (
                  <div key={subtask.id} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <TaskCheck
                        checked={subtask.status === "DONE"}
                        onClick={() => toggleTask(subtask.id)}
                      />
                      {editingTaskId === subtask.id ? (
                        <input
                          autoFocus
                          className="rounded-md border border-[var(--color-border)] bg-[var(--color-card)] px-2 py-1 text-sm font-medium text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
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
                          className={`text-left text-sm ${
                            subtask.status === "DONE"
                              ? "text-[var(--color-muted)] line-through"
                              : "text-[var(--color-foreground)]"
                          }`}
                          onClick={() => startEditingTask(subtask.id, subtask.title)}
                          type="button"
                        >
                          {subtask.title}
                        </button>
                      )}
                    </div>
                    <button
                      className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-muted)] transition hover:text-rose-600"
                      onClick={() => deleteTask(subtask.id)}
                      type="button"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}

                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      className="flex-1 rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
                      onChange={(event) =>
                        setCustomSubtaskDrafts((current) => ({
                          ...current,
                          [task.id]: event.target.value,
                        }))
                      }
                      placeholder="Type a new small task"
                      value={customSubtaskDrafts[task.id] ?? ""}
                    />
                    <button
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--color-foreground)] px-4 py-2 text-sm font-semibold text-[var(--color-surface)]"
                      disabled={isSaving}
                      onClick={() => handleAddSubtask(task.id)}
                      type="button"
                    >
                      <Plus size={16} />
                      Add subtask
                    </button>
                  </div>
                  {subtaskErrors[task.id] ? (
                    <p className="rounded-[1rem] bg-rose-50 px-4 py-3 text-sm text-rose-700">
                      {subtaskErrors[task.id]}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      </DashboardCard>
    </div>
  );
}
