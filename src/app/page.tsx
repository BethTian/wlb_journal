import { ArrowUpRight, CalendarDays, Clock3, Sparkles, Target } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { DashboardCard } from "@/components/dashboard-card";
import { PageHeader } from "@/components/page-header";

const todaySchedule = [
  { time: "09:00", title: "Writing block", tag: "Academic" },
  { time: "14:00", title: "Advisor meeting", tag: "Project: Chapter 2" },
  { time: "18:30", title: "Dinner with friends", tag: "Life" },
];

const tasks = [
  "Revise literature review outline",
  "Prepare three questions for advisor",
  "Walk outside for 30 minutes",
  "Log a short reflection tonight",
];

const projects = [
  { name: "Dissertation Chapter 2", progress: "67%", note: "5 tasks, 1 meeting, 2 notes" },
  { name: "Conference Abstract", progress: "40%", note: "deadline in 12 days" },
  { name: "Work-Life Reset", progress: "55%", note: "sleep and exercise routine" },
];

const goals = [
  "Finish Chapter 2 draft by the end of the month",
  "Protect one evening each week for rest",
  "Write one honest journal entry every weekday",
];

export default function Home() {
  return (
    <AppShell>
      <PageHeader
        badge="Saturday, May 2"
        title="Dashboard"
        description="See today&apos;s plan, protect your energy, and keep your academic projects tied to the life that supports them."
        stats={[
          { label: "Today", value: "4 tasks" },
          { label: "Active projects", value: "3" },
          { label: "This week", value: "2 entries" },
        ]}
      />

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <DashboardCard title="Today’s Schedule" eyebrow="Calendar">
            <div className="space-y-3">
              {todaySchedule.map((item) => (
                <div
                  key={`${item.time}-${item.title}`}
                  className="flex items-start justify-between rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 rounded-xl bg-[var(--color-card)] p-2 text-[var(--color-accent)]">
                      <Clock3 size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[var(--color-foreground)]">
                        {item.title}
                      </p>
                      <p className="mt-1 text-sm text-[var(--color-muted)]">{item.tag}</p>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-[var(--color-muted)]">{item.time}</span>
                </div>
              ))}
            </div>
          </DashboardCard>

          <DashboardCard title="Daily To-Do" eyebrow="Tasks">
            <div className="grid gap-3">
              {tasks.map((task, index) => (
                <label
                  key={task}
                  className="flex items-center gap-3 rounded-[1.25rem] bg-[var(--color-card-alt)] px-4 py-4 text-sm text-[var(--color-foreground)]"
                >
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-[var(--color-border)] accent-[var(--color-accent)]"
                    defaultChecked={index === 2}
                  />
                  <span>{task}</span>
                </label>
              ))}
            </div>
          </DashboardCard>

          <DashboardCard title="Current Goals" eyebrow="Life + Academic">
            <div className="space-y-4">
              {goals.map((goal) => (
                <div key={goal}>
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm font-medium text-[var(--color-foreground)]">{goal}</p>
                    <Target size={16} className="shrink-0 text-[var(--color-accent)]" />
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-[rgba(31,41,55,0.08)]">
                    <div className="h-2 w-3/5 rounded-full bg-[var(--color-accent)]" />
                  </div>
                </div>
              ))}
            </div>
          </DashboardCard>
        </div>

        <div className="space-y-6">
          <DashboardCard title="Project Snapshot" eyebrow="Academic Projects">
            <div className="space-y-3">
              {projects.map((project) => (
                <div
                  key={project.name}
                  className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[var(--color-foreground)]">
                        {project.name}
                      </p>
                      <p className="mt-1 text-sm text-[var(--color-muted)]">{project.note}</p>
                    </div>
                    <span className="rounded-full bg-[var(--color-card)] px-3 py-1 text-xs font-semibold text-[var(--color-accent)]">
                      {project.progress}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </DashboardCard>

          <DashboardCard title="Reflection Prompt" eyebrow="Journal">
            <div className="rounded-[1.5rem] bg-[linear-gradient(180deg,_rgba(15,118,110,0.10),_rgba(15,118,110,0.04))] p-5">
              <div className="flex items-center gap-3 text-[var(--color-accent)]">
                <Sparkles size={18} />
                <span className="text-sm font-semibold">Today’s check-in</span>
              </div>
              <p className="mt-4 text-base leading-8 text-[var(--color-foreground)]">
                What moved forward today, what felt heavy, and what would make tomorrow feel more
                manageable?
              </p>
            </div>
          </DashboardCard>

          <DashboardCard title="Upcoming Deadline" eyebrow="Next milestone">
            <div className="rounded-[1.5rem] bg-[var(--color-card-alt)] p-5">
              <div className="flex items-center gap-3 text-[var(--color-accent)]">
                <CalendarDays size={18} />
                <p className="text-sm font-semibold">Conference abstract submission</p>
              </div>
              <p className="mt-3 text-3xl font-semibold text-[var(--color-foreground)]">12 days</p>
              <p className="mt-2 text-sm leading-6 text-[var(--color-muted)]">
                Keep related tasks, notes, and meetings under the same project to reduce context
                switching.
              </p>
              <button className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--color-foreground)] px-4 py-2 text-sm font-semibold text-[var(--color-surface)] transition hover:opacity-90">
                Open project
                <ArrowUpRight size={16} />
              </button>
            </div>
          </DashboardCard>
        </div>
      </div>
    </AppShell>
  );
}
