"use client";

import { useState, useTransition } from "react";
import {
  CalendarDays,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  CheckSquare,
  Circle,
  Link2,
  MapPin,
  NotebookPen,
  Pencil,
  Plus,
  Target,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { DashboardCard } from "@/components/dashboard-card";
import { deleteJournalEntryAction, saveJournalEntryAction, type JournalActionState } from "@/app/journal/actions";
import { deleteGoalAction, saveGoalAction, type GoalActionState } from "@/app/goals/actions";
import {
  addSubtaskAction,
  createTaskAction,
  deleteTaskAction,
  toggleTaskAction,
  type TaskActionState,
  updateTaskTitleAction,
} from "@/app/todo/actions";
import {
  deleteCalendarEventAction,
  saveCalendarEventAction,
  type CalendarActionState,
} from "@/app/calendar/actions";

type ProjectDetailWorkspaceProps = {
  projectId: string;
  projectCategory: "ACADEMIC" | "LIFE";
  tasks: Array<{
    id: string;
    title: string;
    category: "ACADEMIC" | "LIFE";
    status: "TODO" | "IN_PROGRESS" | "DONE";
    isDaily: boolean;
    dueDate: string | null;
    subtasks: Array<{
      id: string;
      title: string;
      status: "TODO" | "IN_PROGRESS" | "DONE";
    }>;
  }>;
  goals: Array<{
    id: string;
    title: string;
    description: string | null;
    category: "ACADEMIC" | "LIFE";
    status: "NOT_STARTED" | "ACTIVE" | "COMPLETED" | "PAUSED";
    targetDate: string | null;
  }>;
  calendarEvents: Array<{
    id: string;
    title: string;
    category: "ACADEMIC" | "LIFE";
    startAt: string;
    endAt: string;
    location: string | null;
    meetingUrl: string | null;
  }>;
  journalEntries: Array<{
    id: string;
    title: string | null;
    content: string;
    category: "ACADEMIC" | "LIFE";
    entryType: "ACADEMIC" | "LIFE" | "EMOTION" | "FREE_THOUGHT";
    entryDate: string;
  }>;
};

const goalStatusLabel = {
  NOT_STARTED: "Not started",
  ACTIVE: "Active",
  COMPLETED: "Completed",
  PAUSED: "Paused",
} as const;

function toDateInputValue(value: string | null) {
  return value ? value.slice(0, 10) : "";
}

function toTimeInputValue(value: string) {
  return new Date(value).toTimeString().slice(0, 5);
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

export function ProjectDetailWorkspace({
  projectId,
  projectCategory,
  tasks,
  goals,
  calendarEvents,
  journalEntries,
}: ProjectDetailWorkspaceProps) {
  const router = useRouter();
  const sortedTasks = [...tasks].sort((left, right) => {
    if (left.status !== right.status) {
      return left.status === "DONE" ? 1 : -1;
    }

    if (left.isDaily !== right.isDaily) {
      return left.isDaily ? -1 : 1;
    }

    return left.title.localeCompare(right.title);
  });
  const [taskTitle, setTaskTitle] = useState("");
  const [taskIsDaily, setTaskIsDaily] = useState(false);
  const [taskDueDate, setTaskDueDate] = useState("");
  const [firstSubtask, setFirstSubtask] = useState("");
  const [goalId, setGoalId] = useState("");
  const [goalTitle, setGoalTitle] = useState("");
  const [goalDescription, setGoalDescription] = useState("");
  const [goalStatus, setGoalStatus] = useState<"NOT_STARTED" | "ACTIVE" | "COMPLETED" | "PAUSED">(
    "ACTIVE",
  );
  const [goalTargetDate, setGoalTargetDate] = useState("");
  const [calendarEventId, setCalendarEventId] = useState("");
  const [calendarTitle, setCalendarTitle] = useState("");
  const [calendarDate, setCalendarDate] = useState("");
  const [calendarStartTime, setCalendarStartTime] = useState("09:00");
  const [calendarEndTime, setCalendarEndTime] = useState("10:00");
  const [calendarLocation, setCalendarLocation] = useState("");
  const [calendarMeetingUrl, setCalendarMeetingUrl] = useState("");
  const [journalEntryId, setJournalEntryId] = useState("");
  const [journalTitle, setJournalTitle] = useState("");
  const [journalContent, setJournalContent] = useState("");
  const [journalEntryType, setJournalEntryType] = useState<
    "ACADEMIC" | "LIFE" | "EMOTION" | "FREE_THOUGHT"
  >(projectCategory === "ACADEMIC" ? "ACADEMIC" : "LIFE");
  const [taskError, setTaskError] = useState<string | undefined>();
  const [goalError, setGoalError] = useState<string | undefined>();
  const [calendarError, setCalendarError] = useState<string | undefined>();
  const [journalError, setJournalError] = useState<string | undefined>();
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTaskTitle, setEditingTaskTitle] = useState("");
  const [subtaskDrafts, setSubtaskDrafts] = useState<Record<string, string>>({});
  const [subtaskErrors, setSubtaskErrors] = useState<Record<string, string | undefined>>({});
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [quickAddType, setQuickAddType] = useState<"TASK" | "GOAL" | "CALENDAR" | "JOURNAL">(
    "TASK",
  );
  const [collapsedSections, setCollapsedSections] = useState({
    tasks: false,
    calendar: false,
    goals: false,
    journal: false,
  });
  const [isSaving, startSaveTransition] = useTransition();
  const [isMutating, startMutatingTransition] = useTransition();

  function toggleSection(section: "tasks" | "calendar" | "goals" | "journal") {
    setCollapsedSections((current) => ({
      ...current,
      [section]: !current[section],
    }));
  }

  function resetGoalForm() {
    setGoalId("");
    setGoalTitle("");
    setGoalDescription("");
    setGoalStatus("ACTIVE");
    setGoalTargetDate("");
    setGoalError(undefined);
  }

  function resetCalendarForm() {
    setCalendarEventId("");
    setCalendarTitle("");
    setCalendarDate("");
    setCalendarStartTime("09:00");
    setCalendarEndTime("10:00");
    setCalendarLocation("");
    setCalendarMeetingUrl("");
    setCalendarError(undefined);
  }

  function resetJournalForm() {
    setJournalEntryId("");
    setJournalTitle("");
    setJournalContent("");
    setJournalEntryType(projectCategory === "ACADEMIC" ? "ACADEMIC" : "LIFE");
    setJournalError(undefined);
  }

  function handleTaskCreate() {
    const formData = new FormData();
    formData.set("title", taskTitle);
    formData.set("category", projectCategory);
    formData.set("projectId", projectId);
    formData.set("isDaily", String(taskIsDaily));
    formData.set("dueDate", taskDueDate);
    formData.set("firstSubtask", firstSubtask);

    startSaveTransition(async () => {
      const result: TaskActionState = await createTaskAction({}, formData);
      if (result.error) {
        setTaskError(result.error);
        return;
      }

      setTaskTitle("");
      setTaskIsDaily(false);
      setTaskDueDate("");
      setFirstSubtask("");
      setTaskError(undefined);
      router.refresh();
    });
  }

  function handleGoalSave() {
    const formData = new FormData();
    formData.set("goalId", goalId);
    formData.set("title", goalTitle);
    formData.set("description", goalDescription);
    formData.set("category", projectCategory);
    formData.set("status", goalStatus);
    formData.set("targetDate", goalTargetDate);
    formData.set("projectId", projectId);

    startSaveTransition(async () => {
      const result: GoalActionState = await saveGoalAction({}, formData);
      if (result.error) {
        setGoalError(result.error);
        return;
      }

      resetGoalForm();
      router.refresh();
    });
  }

  function handleCalendarSave() {
    const formData = new FormData();
    formData.set("eventId", calendarEventId);
    formData.set("title", calendarTitle);
    formData.set("date", calendarDate);
    formData.set("startTime", calendarStartTime);
    formData.set("endTime", calendarEndTime);
    formData.set("category", projectCategory);
    formData.set("projectId", projectId);
    formData.set("location", calendarLocation);
    formData.set("meetingUrl", calendarMeetingUrl);

    startSaveTransition(async () => {
      const result: CalendarActionState = await saveCalendarEventAction({}, formData);
      if (result.error) {
        setCalendarError(result.error);
        return;
      }

      resetCalendarForm();
      router.refresh();
    });
  }

  function handleJournalSave() {
    const formData = new FormData();
    formData.set("entryId", journalEntryId);
    formData.set("title", journalTitle);
    formData.set("content", journalContent);
    formData.set("category", projectCategory);
    formData.set("entryType", journalEntryType);
    formData.set("projectId", projectId);

    startSaveTransition(async () => {
      const result: JournalActionState = await saveJournalEntryAction({}, formData);
      if (result.error) {
        setJournalError(result.error);
        return;
      }

      resetJournalForm();
      router.refresh();
    });
  }

  function openGoalEdit(goal: ProjectDetailWorkspaceProps["goals"][number]) {
    setGoalId(goal.id);
    setGoalTitle(goal.title);
    setGoalDescription(goal.description ?? "");
    setGoalStatus(goal.status);
    setGoalTargetDate(toDateInputValue(goal.targetDate));
    setGoalError(undefined);
  }

  function openCalendarEdit(event: ProjectDetailWorkspaceProps["calendarEvents"][number]) {
    setCalendarEventId(event.id);
    setCalendarTitle(event.title);
    setCalendarDate(toDateInputValue(event.startAt));
    setCalendarStartTime(toTimeInputValue(event.startAt));
    setCalendarEndTime(toTimeInputValue(event.endAt));
    setCalendarLocation(event.location ?? "");
    setCalendarMeetingUrl(event.meetingUrl ?? "");
    setCalendarError(undefined);
  }

  function openJournalEdit(entry: ProjectDetailWorkspaceProps["journalEntries"][number]) {
    setJournalEntryId(entry.id);
    setJournalTitle(entry.title ?? "");
    setJournalContent(entry.content);
    setJournalEntryType(entry.entryType);
    setJournalError(undefined);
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
      router.refresh();
    });
  }

  function addSubtask(parentId: string) {
    const formData = new FormData();
    formData.set("parentId", parentId);
    formData.set("title", subtaskDrafts[parentId] ?? "");

    startSaveTransition(async () => {
      const result = await addSubtaskAction({}, formData);
      if (result.error) {
        setSubtaskErrors((current) => ({ ...current, [parentId]: result.error }));
        return;
      }
      setSubtaskDrafts((current) => ({ ...current, [parentId]: "" }));
      setSubtaskErrors((current) => ({ ...current, [parentId]: undefined }));
      router.refresh();
    });
  }

  function deleteGoalFromCurrentEdit(targetGoalId: string) {
    startMutatingTransition(async () => {
      await deleteGoalAction(targetGoalId);
      if (goalId === targetGoalId) {
        resetGoalForm();
      }
      router.refresh();
    });
  }

  function deleteCalendarEvent(eventId: string) {
    startMutatingTransition(async () => {
      await deleteCalendarEventAction(eventId);
      if (calendarEventId === eventId) {
        resetCalendarForm();
      }
      router.refresh();
    });
  }

  function deleteJournal(entryId: string) {
    startMutatingTransition(async () => {
      await deleteJournalEntryAction(entryId);
      if (journalEntryId === entryId) {
        resetJournalForm();
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <DashboardCard title="Workspace Flow" eyebrow="Jump across this project">
        <div className="flex flex-wrap gap-3">
          {[
            { href: "#project-quick-add", label: "Quick add" },
            { href: "#project-tasks", label: `Tasks · ${tasks.length}` },
            { href: "#project-calendar", label: `Calendar · ${calendarEvents.length}` },
            { href: "#project-goals", label: `Goals · ${goals.length}` },
            { href: "#project-journal", label: `Journal · ${journalEntries.length}` },
          ].map((item) => (
            <a
              key={item.href}
              className="rounded-full border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)] transition hover:bg-[var(--color-card)]"
              href={item.href}
            >
              {item.label}
            </a>
          ))}
        </div>
      </DashboardCard>

      <div id="project-quick-add">
        <DashboardCard
          title="Quick Add"
          eyebrow="Work inside this project"
          actions={
            <button
              className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)] transition hover:bg-[var(--color-card-alt)]"
              onClick={() => {
                setIsQuickAddOpen((current) => !current);
                setQuickAddType("TASK");
              }}
              type="button"
            >
              <Plus size={16} />
              {isQuickAddOpen ? "Hide add tools" : "Open quick add"}
            </button>
          }
        >
        {isQuickAddOpen ? (
        <div className="space-y-6">
          <section className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4">
            <label className="block text-sm font-semibold text-[var(--color-foreground)]">
              Quick add type
            </label>
            <select
              className="mt-3 w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
              onChange={(event) =>
                setQuickAddType(
                  event.target.value as "TASK" | "GOAL" | "CALENDAR" | "JOURNAL",
                )
              }
              value={quickAddType}
            >
              <option value="TASK">Quick add task</option>
              <option value="GOAL">Quick add goal</option>
              <option value="CALENDAR">Quick add calendar event</option>
              <option value="JOURNAL">Quick add journal note</option>
            </select>
          </section>

          {quickAddType === "TASK" ? (
            <section className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4">
              <div className="flex items-center gap-2 text-[var(--color-accent)]">
                <CheckSquare size={16} />
                <span className="text-sm font-semibold">Add task</span>
              </div>
              <div className="mt-3 space-y-3">
                <input className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]" onChange={(event) => setTaskTitle(event.target.value)} placeholder="Task title" value={taskTitle} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="flex items-center gap-2 text-sm text-[var(--color-muted)]">
                    <input checked={taskIsDaily} onChange={(event) => setTaskIsDaily(event.target.checked)} type="checkbox" />
                    Daily task
                  </label>
                  <input className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]" onChange={(event) => setTaskDueDate(event.target.value)} type="date" value={taskDueDate} />
                </div>
                {!taskIsDaily ? <input className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]" onChange={(event) => setFirstSubtask(event.target.value)} placeholder="First small task" value={firstSubtask} /> : null}
                {taskError ? <p className="text-sm text-rose-700">{taskError}</p> : null}
                <button className="inline-flex items-center gap-2 rounded-full bg-[var(--color-foreground)] px-4 py-2 text-sm font-semibold text-[var(--color-surface)] disabled:opacity-60" disabled={isSaving} onClick={handleTaskCreate} type="button"><Plus size={16} />Add task</button>
              </div>
            </section>
          ) : null}

          {quickAddType === "GOAL" ? (
            <section className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4">
              <div className="flex items-center gap-2 text-[var(--color-accent)]">
                <Target size={16} />
                <span className="text-sm font-semibold">{goalId ? "Edit goal" : "Add goal"}</span>
              </div>
              <div className="mt-3 space-y-3">
                <input className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]" onChange={(event) => setGoalTitle(event.target.value)} placeholder="Goal title" value={goalTitle} />
                <textarea className="min-h-24 w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm leading-7 text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]" onChange={(event) => setGoalDescription(event.target.value)} placeholder="Why does this goal matter?" value={goalDescription} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <select className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]" onChange={(event) => setGoalStatus(event.target.value as "NOT_STARTED" | "ACTIVE" | "COMPLETED" | "PAUSED")} value={goalStatus}>
                    <option value="NOT_STARTED">Not started</option>
                    <option value="ACTIVE">Active</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="PAUSED">Paused</option>
                  </select>
                  <input className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]" onChange={(event) => setGoalTargetDate(event.target.value)} type="date" value={goalTargetDate} />
                </div>
                {goalError ? <p className="text-sm text-rose-700">{goalError}</p> : null}
                <div className="flex gap-2">
                  <button className="inline-flex items-center gap-2 rounded-full bg-[var(--color-foreground)] px-4 py-2 text-sm font-semibold text-[var(--color-surface)] disabled:opacity-60" disabled={isSaving} onClick={handleGoalSave} type="button"><Plus size={16} />{goalId ? "Save goal" : "Add goal"}</button>
                  {goalId ? <button className="rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)]" onClick={resetGoalForm} type="button">Cancel</button> : null}
                </div>
              </div>
            </section>
          ) : null}

          {quickAddType === "CALENDAR" ? (
            <section className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4">
              <div className="flex items-center gap-2 text-[var(--color-accent)]">
                <CalendarDays size={16} />
                <span className="text-sm font-semibold">{calendarEventId ? "Edit calendar event" : "Add calendar event"}</span>
              </div>
              <div className="mt-3 space-y-3">
                <input className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]" onChange={(event) => setCalendarTitle(event.target.value)} placeholder="Event title" value={calendarTitle} />
                <input className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]" onChange={(event) => setCalendarDate(event.target.value)} type="date" value={calendarDate} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <input className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]" onChange={(event) => setCalendarStartTime(event.target.value)} type="time" value={calendarStartTime} />
                  <input className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]" onChange={(event) => setCalendarEndTime(event.target.value)} type="time" value={calendarEndTime} />
                </div>
                <input className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]" onChange={(event) => setCalendarLocation(event.target.value)} placeholder="Location" value={calendarLocation} />
                <input className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]" onChange={(event) => setCalendarMeetingUrl(event.target.value)} placeholder="Meeting link" value={calendarMeetingUrl} />
                {calendarError ? <p className="text-sm text-rose-700">{calendarError}</p> : null}
                <div className="flex gap-2">
                  <button className="inline-flex items-center gap-2 rounded-full bg-[var(--color-foreground)] px-4 py-2 text-sm font-semibold text-[var(--color-surface)] disabled:opacity-60" disabled={isSaving} onClick={handleCalendarSave} type="button"><Plus size={16} />{calendarEventId ? "Save event" : "Add event"}</button>
                  {calendarEventId ? <button className="rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)]" onClick={resetCalendarForm} type="button">Cancel</button> : null}
                </div>
              </div>
            </section>
          ) : null}

          {quickAddType === "JOURNAL" ? (
            <section className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4">
              <div className="flex items-center gap-2 text-[var(--color-accent)]">
                <NotebookPen size={16} />
                <span className="text-sm font-semibold">{journalEntryId ? "Edit journal note" : "Add journal note"}</span>
              </div>
              <div className="mt-3 space-y-3">
                <input className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]" onChange={(event) => setJournalTitle(event.target.value)} placeholder="Entry title" value={journalTitle} />
                <select className="w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]" onChange={(event) => setJournalEntryType(event.target.value as "ACADEMIC" | "LIFE" | "EMOTION" | "FREE_THOUGHT")} value={journalEntryType}>
                  <option value="ACADEMIC">Academic</option>
                  <option value="LIFE">Life</option>
                  <option value="EMOTION">Emotion</option>
                  <option value="FREE_THOUGHT">Free thought</option>
                </select>
                <textarea className="min-h-28 w-full rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm leading-7 text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]" onChange={(event) => setJournalContent(event.target.value)} placeholder="Write something connected to this project." value={journalContent} />
                {journalError ? <p className="text-sm text-rose-700">{journalError}</p> : null}
                <div className="flex gap-2">
                  <button className="inline-flex items-center gap-2 rounded-full bg-[var(--color-foreground)] px-4 py-2 text-sm font-semibold text-[var(--color-surface)] disabled:opacity-60" disabled={isSaving} onClick={handleJournalSave} type="button"><Plus size={16} />{journalEntryId ? "Save note" : "Add note"}</button>
                  {journalEntryId ? <button className="rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)]" onClick={resetJournalForm} type="button">Cancel</button> : null}
                </div>
              </div>
            </section>
          ) : null}
        </div>
        ) : (
          <div className="rounded-[1.75rem] bg-[var(--color-card-alt)] px-5 py-5 text-sm leading-7 text-[var(--color-muted)]">
            Open Quick Add when you want to create a task, goal, calendar event, or journal note
            inside this project.
          </div>
        )}
        </DashboardCard>
      </div>

      <div id="project-tasks">
        <DashboardCard
          title="Linked Tasks"
          eyebrow="Action layer"
          actions={
            <button
              className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)] transition hover:bg-[var(--color-card-alt)]"
              onClick={() => toggleSection("tasks")}
              type="button"
            >
              {collapsedSections.tasks ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
              {collapsedSections.tasks ? "Expand" : "Collapse"}
            </button>
          }
        >
        {collapsedSections.tasks ? (
          <div className="rounded-[1.75rem] bg-[var(--color-card-alt)] px-5 py-5 text-sm leading-7 text-[var(--color-muted)]">
            Tasks are tucked away for now. Expand this section whenever you want to manage them.
          </div>
        ) : (
        <div className="space-y-4">
          {sortedTasks.length > 0 ? sortedTasks.map((task) => (
            <article key={task.id} className="rounded-[1.75rem] bg-[var(--color-card-alt)] px-5 py-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <TaskCheck checked={task.status === "DONE"} onClick={() => toggleTask(task.id)} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                      <span>{task.isDaily ? "Daily task" : "Long-term task"}</span>
                      <span className="text-[var(--color-muted)]">·</span>
                      <span>{task.category === "ACADEMIC" ? "Academic" : "Life"}</span>
                      <span className="text-[var(--color-muted)]">·</span>
                      <span>{task.status === "DONE" ? "Completed" : "Open"}</span>
                    </div>
                    {editingTaskId === task.id ? (
                      <input autoFocus className="mt-2 rounded-md border border-[var(--color-border)] bg-[var(--color-card)] px-2 py-1 text-sm font-semibold text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]" onBlur={saveEditedTaskTitle} onChange={(event) => setEditingTaskTitle(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); saveEditedTaskTitle(); } }} value={editingTaskTitle} />
                    ) : (
                      <button className="mt-2 text-left text-sm font-semibold text-[var(--color-foreground)]" onClick={() => startEditingTask(task.id, task.title)} type="button">{task.title}</button>
                    )}
                    {task.dueDate ? <p className="mt-2 text-xs text-[var(--color-muted)]">Deadline {new Date(task.dueDate).toLocaleDateString()}</p> : null}
                    {task.subtasks.length > 0 ? (
                      <div className="mt-3 space-y-2">
                        {task.subtasks.map((subtask) => (
                          <div key={subtask.id} className="flex items-center justify-between gap-3 rounded-[1rem] bg-[var(--color-card)] px-3 py-3">
                            <div className="flex items-center gap-3">
                              <TaskCheck checked={subtask.status === "DONE"} onClick={() => toggleTask(subtask.id)} />
                              {editingTaskId === subtask.id ? (
                                <input autoFocus className="rounded-md border border-[var(--color-border)] bg-white px-2 py-1 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]" onBlur={saveEditedTaskTitle} onChange={(event) => setEditingTaskTitle(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); saveEditedTaskTitle(); } }} value={editingTaskTitle} />
                              ) : (
                                <button className={`text-left text-sm ${subtask.status === "DONE" ? "text-[var(--color-muted)] line-through" : "text-[var(--color-foreground)]"}`} onClick={() => startEditingTask(subtask.id, subtask.title)} type="button">{subtask.title}</button>
                              )}
                            </div>
                            <button className="rounded-full bg-white p-2 text-[var(--color-muted)] transition hover:text-rose-600 disabled:opacity-60" disabled={isMutating} onClick={() => deleteTask(subtask.id)} type="button"><Trash2 size={15} /></button>
                          </div>
                        ))}
                      </div>
                    ) : null}
                    {!task.isDaily ? (
                      <div className="mt-3 space-y-2">
                        <div className="flex gap-2">
                          <input className="flex-1 rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]" onChange={(event) => setSubtaskDrafts((current) => ({ ...current, [task.id]: event.target.value }))} placeholder="Type a new small task" value={subtaskDrafts[task.id] ?? ""} />
                          <button className="inline-flex items-center gap-2 rounded-full bg-[var(--color-foreground)] px-4 py-2 text-sm font-semibold text-[var(--color-surface)] disabled:opacity-60" disabled={isSaving} onClick={() => addSubtask(task.id)} type="button"><Plus size={16} />Add</button>
                        </div>
                        {subtaskErrors[task.id] ? <p className="text-sm text-rose-700">{subtaskErrors[task.id]}</p> : null}
                      </div>
                    ) : null}
                  </div>
                </div>
                <button className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-muted)] transition hover:text-rose-600 disabled:opacity-60" disabled={isMutating} onClick={() => deleteTask(task.id)} type="button"><Trash2 size={15} /></button>
              </div>
            </article>
          )) : (
            <div className="rounded-[1.75rem] bg-[var(--color-card-alt)] px-5 py-5 text-sm leading-7 text-[var(--color-muted)]">No tasks are linked to this project yet.</div>
          )}
        </div>
        )}
        </DashboardCard>
      </div>

      <div id="project-calendar">
        <DashboardCard
          title="Calendar Events"
          eyebrow="Time and schedule"
          actions={
            <button
              className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)] transition hover:bg-[var(--color-card-alt)]"
              onClick={() => toggleSection("calendar")}
              type="button"
            >
              {collapsedSections.calendar ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
              {collapsedSections.calendar ? "Expand" : "Collapse"}
            </button>
          }
        >
        {collapsedSections.calendar ? (
          <div className="rounded-[1.75rem] bg-[var(--color-card-alt)] px-5 py-5 text-sm leading-7 text-[var(--color-muted)]">
            Calendar events are hidden for the moment. Expand this section to see the schedule again.
          </div>
        ) : (
        <div className="space-y-4">
          {calendarEvents.length > 0 ? calendarEvents.map((event) => (
            <article key={event.id} className="rounded-[1.75rem] bg-[var(--color-card-alt)] px-5 py-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <CalendarDays size={16} className="mt-1 text-[var(--color-accent)]" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                      <span>{event.category === "ACADEMIC" ? "Academic" : "Life"}</span>
                      <span className="text-[var(--color-muted)]">·</span>
                      <span>{new Date(event.startAt).toLocaleDateString()}</span>
                    </div>
                    <h3 className="mt-2 text-sm font-semibold text-[var(--color-foreground)]">{event.title}</h3>
                    <p className="mt-2 text-sm text-[var(--color-muted)]">
                      {new Date(event.startAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} - {new Date(event.endAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </p>
                    {event.location ? <p className="mt-2 flex items-center gap-2 text-sm text-[var(--color-muted)]"><MapPin size={14} />{event.location}</p> : null}
                    {event.meetingUrl ? <a className="mt-2 flex items-center gap-2 text-sm text-[var(--color-accent)] hover:underline" href={event.meetingUrl} rel="noreferrer" target="_blank"><Link2 size={14} />Open link</a> : null}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-muted)] transition hover:text-[var(--color-foreground)]" onClick={() => openCalendarEdit(event)} type="button"><Pencil size={15} /></button>
                  <button className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-muted)] transition hover:text-rose-600 disabled:opacity-60" disabled={isMutating} onClick={() => deleteCalendarEvent(event.id)} type="button"><Trash2 size={15} /></button>
                </div>
              </div>
            </article>
          )) : (
            <div className="rounded-[1.75rem] bg-[var(--color-card-alt)] px-5 py-5 text-sm leading-7 text-[var(--color-muted)]">No calendar events are linked to this project yet.</div>
          )}
        </div>
        )}
        </DashboardCard>
      </div>

      <div id="project-goals">
        <DashboardCard
          title="Linked Goals"
          eyebrow="Purpose and direction"
          actions={
            <button
              className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)] transition hover:bg-[var(--color-card-alt)]"
              onClick={() => toggleSection("goals")}
              type="button"
            >
              {collapsedSections.goals ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
              {collapsedSections.goals ? "Expand" : "Collapse"}
            </button>
          }
        >
        {collapsedSections.goals ? (
          <div className="rounded-[1.75rem] bg-[var(--color-card-alt)] px-5 py-5 text-sm leading-7 text-[var(--color-muted)]">
            Goals are currently collapsed. Expand this section when you want to review direction.
          </div>
        ) : (
        <div className="space-y-4">
          {goals.length > 0 ? goals.map((goal) => (
            <article key={goal.id} className="rounded-[1.75rem] bg-[var(--color-card-alt)] px-5 py-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Target size={16} className="mt-1 text-[var(--color-accent)]" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                      <span>{goal.category === "ACADEMIC" ? "Academic" : "Life"}</span>
                      <span className="text-[var(--color-muted)]">·</span>
                      <span>{goalStatusLabel[goal.status]}</span>
                    </div>
                    <h3 className="mt-2 text-sm font-semibold text-[var(--color-foreground)]">{goal.title}</h3>
                    {goal.description ? <p className="mt-2 text-sm leading-7 text-[var(--color-muted)]">{goal.description}</p> : null}
                    {goal.targetDate ? <p className="mt-2 text-xs text-[var(--color-muted)]">Target {new Date(goal.targetDate).toLocaleDateString()}</p> : null}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-muted)] transition hover:text-[var(--color-foreground)]" onClick={() => openGoalEdit(goal)} type="button"><Pencil size={15} /></button>
                  <button className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-muted)] transition hover:text-rose-600 disabled:opacity-60" disabled={isMutating} onClick={() => deleteGoalFromCurrentEdit(goal.id)} type="button"><Trash2 size={15} /></button>
                </div>
              </div>
            </article>
          )) : (
            <div className="rounded-[1.75rem] bg-[var(--color-card-alt)] px-5 py-5 text-sm leading-7 text-[var(--color-muted)]">No goals are tied to this project yet.</div>
          )}
        </div>
        )}
        </DashboardCard>
      </div>

      <div id="project-journal">
        <DashboardCard
          title="Journal Trail"
          eyebrow="Reflection and progress"
          actions={
            <button
              className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)] transition hover:bg-[var(--color-card-alt)]"
              onClick={() => toggleSection("journal")}
              type="button"
            >
              {collapsedSections.journal ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
              {collapsedSections.journal ? "Expand" : "Collapse"}
            </button>
          }
        >
        {collapsedSections.journal ? (
          <div className="rounded-[1.75rem] bg-[var(--color-card-alt)] px-5 py-5 text-sm leading-7 text-[var(--color-muted)]">
            Journal notes are hidden for now. Expand this section when you want to read or edit them.
          </div>
        ) : (
        <div className="space-y-4">
          {journalEntries.length > 0 ? journalEntries.map((entry) => (
            <article key={entry.id} className="rounded-[1.75rem] bg-[var(--color-card-alt)] px-5 py-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <NotebookPen size={16} className="mt-1 text-[var(--color-accent)]" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-accent)]">
                      <span>{entry.entryType.replaceAll("_", " ")}</span>
                      <span className="text-[var(--color-muted)]">·</span>
                      <span>{new Date(entry.entryDate).toLocaleDateString()}</span>
                    </div>
                    <h3 className="mt-2 text-sm font-semibold text-[var(--color-foreground)]">{entry.title || "Untitled entry"}</h3>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-[var(--color-muted)]">{entry.content}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-muted)] transition hover:text-[var(--color-foreground)]" onClick={() => openJournalEdit(entry)} type="button"><Pencil size={15} /></button>
                  <button className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-muted)] transition hover:text-rose-600 disabled:opacity-60" disabled={isMutating} onClick={() => deleteJournal(entry.id)} type="button"><Trash2 size={15} /></button>
                </div>
              </div>
            </article>
          )) : (
            <div className="rounded-[1.75rem] bg-[var(--color-card-alt)] px-5 py-5 text-sm leading-7 text-[var(--color-muted)]">No journal entries are linked to this project yet.</div>
          )}
        </div>
        )}
        </DashboardCard>
      </div>
    </div>
  );
}
