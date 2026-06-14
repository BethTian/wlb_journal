"use client";

import { useCallback, useMemo, useState, useTransition } from "react";
import { ChevronLeft, ChevronRight, Clock3, Link2, MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { DashboardCard } from "@/components/dashboard-card";
import {
  deleteCalendarEventAction,
  saveCalendarEventAction,
  type CalendarActionState,
} from "@/app/calendar/actions";

type CategoryFilter = "ALL" | "ACADEMIC" | "LIFE";

type ProjectOption = {
  id: string;
  title: string;
  category: "ACADEMIC" | "LIFE";
};

type CalendarEventItem = {
  id: string;
  title: string;
  category: "ACADEMIC" | "LIFE";
  startAt: string;
  endAt: string;
  location: string | null;
  meetingUrl: string | null;
  projectId: string | null;
  projectTitle: string | null;
};

type CalendarBoardProps = {
  projects: ProjectOption[];
  events: CalendarEventItem[];
};

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function startOfMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function toDateString(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toTimeString(date: Date) {
  return `${`${date.getHours()}`.padStart(2, "0")}:${`${date.getMinutes()}`.padStart(2, "0")}`;
}

function formatTimeRange(startAt: string, endAt: string) {
  const start = new Date(startAt);
  const end = new Date(endAt);
  return `${toTimeString(start)} - ${toTimeString(end)}`;
}

function buildMonthDays(monthDate: Date, events: CalendarEventItem[]) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const firstWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();
  const todayString = toDateString(new Date());

  const cells: Array<{
    key: string;
    day: number;
    dateString: string;
    muted?: boolean;
    current?: boolean;
    events: CalendarEventItem[];
  }> = [];

  for (let i = firstWeekday - 1; i >= 0; i -= 1) {
    const day = daysInPrevMonth - i;
    const date = new Date(year, month - 1, day);
    const dateString = toDateString(date);
    cells.push({
      key: `prev-${dateString}`,
      day,
      dateString,
      muted: true,
      current: dateString === todayString,
      events: events.filter((event) => toDateString(new Date(event.startAt)) === dateString),
    });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = new Date(year, month, day);
    const dateString = toDateString(date);
    cells.push({
      key: `current-${dateString}`,
      day,
      dateString,
      current: dateString === todayString,
      events: events.filter((event) => toDateString(new Date(event.startAt)) === dateString),
    });
  }

  const remaining = 42 - cells.length;

  for (let day = 1; day <= remaining; day += 1) {
    const date = new Date(year, month + 1, day);
    const dateString = toDateString(date);
    cells.push({
      key: `next-${dateString}`,
      day,
      dateString,
      muted: true,
      current: dateString === todayString,
      events: events.filter((event) => toDateString(new Date(event.startAt)) === dateString),
    });
  }

  return cells;
}

export function CalendarBoard({ projects, events }: CalendarBoardProps) {
  const router = useRouter();
  const [currentMonth, setCurrentMonth] = useState(() => startOfMonth(new Date()));
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("ALL");
  const [projectFilter, setProjectFilter] = useState("");
  const [selectedDateString, setSelectedDateString] = useState(() => toDateString(new Date()));
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");
  const [category, setCategory] = useState<"ACADEMIC" | "LIFE">("ACADEMIC");
  const [projectId, setProjectId] = useState("");
  const [location, setLocation] = useState("");
  const [meetingUrl, setMeetingUrl] = useState("");
  const [formError, setFormError] = useState<string | undefined>();
  const [isSaving, startSaveTransition] = useTransition();
  const [isDeleting, startDeleteTransition] = useTransition();

  const availableProjectFilters = useMemo(() => {
    if (categoryFilter === "ALL") {
      return projects;
    }

    return projects.filter((project) => project.category === categoryFilter);
  }, [categoryFilter, projects]);

  const effectiveProjectFilter =
    projectFilter && availableProjectFilters.some((item) => item.id === projectFilter)
      ? projectFilter
      : "";

  const filteredEvents = useMemo(
    () =>
      events.filter((event) => {
        if (categoryFilter !== "ALL" && event.category !== categoryFilter) {
          return false;
        }

        if (effectiveProjectFilter && event.projectId !== effectiveProjectFilter) {
          return false;
        }

        return true;
      }),
    [events, categoryFilter, effectiveProjectFilter],
  );

  const monthDays = useMemo(
    () => buildMonthDays(currentMonth, filteredEvents),
    [currentMonth, filteredEvents],
  );

  const selectedDay =
    monthDays.find((day) => day.dateString === selectedDateString) ?? monthDays[0];

  const filteredProjectOptions = useMemo(() => {
    return projects.filter((project) => project.category === category);
  }, [projects, category]);

  const resetForm = useCallback(() => {
    setEditingEventId(null);
    setTitle("");
    setStartTime("09:00");
    setEndTime("10:00");
    setCategory("ACADEMIC");
    setProjectId("");
    setLocation("");
    setMeetingUrl("");
    setFormError(undefined);
  }, []);

  const openEdit = useCallback((event: CalendarEventItem) => {
    setEditingEventId(event.id);
    setTitle(event.title);
    setStartTime(toTimeString(new Date(event.startAt)));
    setEndTime(toTimeString(new Date(event.endAt)));
    setCategory(event.category);
    setProjectId(event.projectId ?? "");
    setLocation(event.location ?? "");
    setMeetingUrl(event.meetingUrl ?? "");
    setSelectedDateString(toDateString(new Date(event.startAt)));
    setFormError(undefined);
  }, []);

  function handleSave(formData: FormData) {
    startSaveTransition(async () => {
      const result: CalendarActionState = await saveCalendarEventAction({}, formData);

      if (result.error) {
        setFormError(result.error);
        return;
      }

      resetForm();
      router.refresh();
    });
  }

  function handleDelete(eventId: string) {
    startDeleteTransition(async () => {
      await deleteCalendarEventAction(eventId);
      if (editingEventId === eventId) {
        resetForm();
      }
      router.refresh();
    });
  }

  const monthLabel = currentMonth.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="grid gap-6 xl:grid-cols-[1.35fr_0.65fr]">
      <DashboardCard title={monthLabel} eyebrow="Month view">
        <div className="space-y-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2">
              <button
                className="rounded-full border border-[var(--color-border)] bg-[var(--color-card-alt)] p-2 text-[var(--color-muted)] transition hover:text-[var(--color-foreground)]"
                onClick={() =>
                  setCurrentMonth(
                    (current) => new Date(current.getFullYear(), current.getMonth() - 1, 1),
                  )
                }
                type="button"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                className="rounded-full border border-[var(--color-border)] bg-[var(--color-card-alt)] p-2 text-[var(--color-muted)] transition hover:text-[var(--color-foreground)]"
                onClick={() =>
                  setCurrentMonth(
                    (current) => new Date(current.getFullYear(), current.getMonth() + 1, 1),
                  )
                }
                type="button"
              >
                <ChevronRight size={16} />
              </button>
              <button
                className="rounded-full bg-[var(--color-foreground)] px-4 py-2 text-sm font-semibold text-[var(--color-surface)]"
                onClick={() => {
                  const today = new Date();
                  setCurrentMonth(startOfMonth(today));
                  setSelectedDateString(toDateString(today));
                  resetForm();
                }}
                type="button"
              >
                Today
              </button>
            </div>

            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              <span className="rounded-full bg-sky-100 px-3 py-1 text-sky-900">Academic</span>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-900">Life</span>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <select
              className="rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
              onChange={(event) => setCategoryFilter(event.target.value as CategoryFilter)}
              value={categoryFilter}
            >
              <option value="ALL">All categories</option>
              <option value="ACADEMIC">Academic</option>
              <option value="LIFE">Life</option>
            </select>
            <select
              className="rounded-[1rem] border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
              onChange={(event) => setProjectFilter(event.target.value)}
              value={effectiveProjectFilter}
            >
              <option value="">All projects</option>
              {availableProjectFilters.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.title}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-hidden rounded-[1.75rem] border border-[var(--color-border)]">
            <div className="grid grid-cols-7 bg-[var(--color-card-alt)]">
              {weekDays.map((day) => (
                <div
                  key={day}
                  className="border-b border-r border-[var(--color-border)] px-3 py-3 text-center text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-muted)] last:border-r-0"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7">
              {monthDays.map((item) => {
                const isSelected = item.dateString === selectedDateString;

                return (
                  <button
                    key={item.key}
                    className={`min-h-[150px] border-r border-b border-[var(--color-border)] p-2 text-left transition last:border-r-0 ${
                      item.muted ? "bg-[rgba(31,41,55,0.02)]" : "bg-[var(--color-card)]"
                    } ${isSelected ? "ring-2 ring-inset ring-[var(--color-accent)]" : "hover:bg-[var(--color-card-alt)]/70"}`}
                    onClick={() => {
                      setSelectedDateString(item.dateString);
                      resetForm();
                    }}
                    type="button"
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                          item.current
                            ? "bg-[var(--color-accent)] text-white"
                            : item.muted
                              ? "text-[var(--color-muted)]"
                              : "text-[var(--color-foreground)]"
                        }`}
                      >
                        {item.day}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      {item.events.slice(0, 3).map((event) => (
                        <div
                          key={event.id}
                          className={`rounded-xl px-2 py-1.5 text-[11px] leading-4 ${
                            event.category === "ACADEMIC"
                              ? "bg-sky-100 text-sky-900"
                              : "bg-amber-100 text-amber-900"
                          }`}
                        >
                          <div className="font-semibold">{formatTimeRange(event.startAt, event.endAt)}</div>
                          <div className="truncate">{event.title}</div>
                        </div>
                      ))}

                      {item.events.length > 3 ? (
                        <div className="px-1 text-[11px] font-medium text-[var(--color-muted)]">
                          +{item.events.length - 3} more
                        </div>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </DashboardCard>

      <div className="space-y-6">
        <DashboardCard title="Selected Day" eyebrow={selectedDay.dateString}>
          <div className="space-y-3">
            {selectedDay.events.length > 0 ? (
              selectedDay.events.map((event) => (
                <div
                  key={event.id}
                  className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <Clock3 size={16} className="mt-1 text-[var(--color-accent)]" />
                      <div>
                        <p className="text-sm font-semibold text-[var(--color-foreground)]">
                          {event.title}
                        </p>
                        <p className="mt-1 text-sm text-[var(--color-muted)]">
                          {formatTimeRange(event.startAt, event.endAt)}
                        </p>
                        <p className="mt-1 text-sm text-[var(--color-muted)]">
                          {event.category === "ACADEMIC" ? "Academic" : "Life"}
                          {event.projectTitle ? ` · ${event.projectTitle}` : ""}
                        </p>
                        {event.location ? (
                          <p className="mt-1 flex items-center gap-2 text-sm text-[var(--color-muted)]">
                            <MapPin size={14} />
                            {event.location}
                          </p>
                        ) : null}
                        {event.meetingUrl ? (
                          <a
                            className="mt-1 flex items-center gap-2 text-sm text-[var(--color-accent)] hover:underline"
                            href={event.meetingUrl}
                            rel="noreferrer"
                            target="_blank"
                          >
                            <Link2 size={14} />
                            Open link
                          </a>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-muted)] transition hover:text-[var(--color-foreground)]"
                        onClick={() => openEdit(event)}
                        type="button"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        className="rounded-full bg-[var(--color-card)] p-2 text-[var(--color-muted)] transition hover:text-rose-600 disabled:opacity-60"
                        disabled={isDeleting}
                        onClick={() => handleDelete(event.id)}
                        type="button"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-5 text-sm leading-7 text-[var(--color-muted)]">
                No events match the current filter for this day yet.
              </div>
            )}
          </div>
        </DashboardCard>

        <DashboardCard
          title={editingEventId ? "Edit Event" : "Add"}
          eyebrow={`${editingEventId ? "Update" : "Create"} event for ${selectedDay.dateString}`}
        >
          <form action={handleSave} className="space-y-3">
            <input name="eventId" type="hidden" value={editingEventId ?? ""} />
            <input name="date" type="hidden" value={selectedDay.dateString} />

            <input
              className="w-full rounded-[1.25rem] border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
              name="title"
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Event title"
              value={title}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                className="w-full rounded-[1.25rem] border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
                name="startTime"
                onChange={(event) => setStartTime(event.target.value)}
                type="time"
                value={startTime}
              />
              <input
                className="w-full rounded-[1.25rem] border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
                name="endTime"
                onChange={(event) => setEndTime(event.target.value)}
                type="time"
                value={endTime}
              />
            </div>

            <select
              className="w-full rounded-[1.25rem] border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
              name="category"
              onChange={(event) => {
                setCategory(event.target.value as "ACADEMIC" | "LIFE");
                setProjectId("");
              }}
              value={category}
            >
              <option value="ACADEMIC">Academic</option>
              <option value="LIFE">Life</option>
            </select>

            <select
              className="w-full rounded-[1.25rem] border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none focus:border-[var(--color-accent)]"
              name="projectId"
              onChange={(event) => setProjectId(event.target.value)}
              value={projectId}
            >
              <option value="">No project</option>
              {filteredProjectOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.title}
                </option>
              ))}
            </select>

            <input
              className="w-full rounded-[1.25rem] border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
              name="location"
              onChange={(event) => setLocation(event.target.value)}
              placeholder="Location"
              value={location}
            />

            <input
              className="w-full rounded-[1.25rem] border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-3 text-sm text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-accent)]"
              name="meetingUrl"
              onChange={(event) => setMeetingUrl(event.target.value)}
              placeholder="Meeting link or Zoom URL"
              value={meetingUrl}
            />

            {formError ? (
              <p className="rounded-[1rem] bg-rose-50 px-4 py-3 text-sm text-rose-700">{formError}</p>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <button
                className="inline-flex items-center gap-2 rounded-full bg-[var(--color-foreground)] px-4 py-2 text-sm font-semibold text-[var(--color-surface)] transition hover:opacity-90 disabled:opacity-60"
                disabled={isSaving}
                type="submit"
              >
                <Plus size={16} />
                {isSaving ? "Saving..." : editingEventId ? "Save changes" : "Add event"}
              </button>

              {editingEventId ? (
                <button
                  className="rounded-full border border-[var(--color-border)] bg-[var(--color-card-alt)] px-4 py-2 text-sm font-semibold text-[var(--color-foreground)]"
                  onClick={resetForm}
                  type="button"
                >
                  Cancel edit
                </button>
              ) : null}
            </div>
          </form>
        </DashboardCard>
      </div>
    </div>
  );
}
