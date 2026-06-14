import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { CalendarBoard } from "@/components/calendar-board";
import { PageHeader } from "@/components/page-header";
import { getCurrentSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export default async function CalendarPage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/signin");
  }

  const [projects, events] = await Promise.all([
    prisma.project.findMany({
      where: { userId: session.user.id },
      orderBy: [{ category: "asc" }, { title: "asc" }],
      select: {
        id: true,
        title: true,
        category: true,
      },
    }),
    prisma.calendarEvent.findMany({
      where: { userId: session.user.id },
      orderBy: [{ startAt: "asc" }, { createdAt: "asc" }],
      include: {
        project: {
          select: {
            title: true,
          },
        },
      },
    }),
  ]);

  return (
    <AppShell>
      <PageHeader
        badge={`Signed in as ${session.user.email}`}
        title="Calendar"
        description="Use one month-view calendar to place academic work, life plans, meetings, rest, and project-related events on the same timeline."
        stats={[
          { label: "Filter layer", value: "Category + project" },
          { label: "View", value: "Month" },
          { label: "Style", value: "Google Calendar" },
        ]}
      />

      <CalendarBoard
        events={events.map((event) => ({
          id: event.id,
          title: event.title,
          category: event.category,
          startAt: event.startAt.toISOString(),
          endAt: event.endAt.toISOString(),
          location: event.location,
          meetingUrl: event.meetingUrl,
          projectId: event.projectId,
          projectTitle: event.project?.title ?? null,
        }))}
        projects={projects}
      />
    </AppShell>
  );
}
