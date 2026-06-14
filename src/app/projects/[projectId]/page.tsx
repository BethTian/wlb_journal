import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { ProjectDetailHeader } from "@/components/project-detail-header";
import { ProjectDetailWorkspace } from "@/components/project-detail-workspace";
import { getCurrentSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

type ProjectDetailPageProps = {
  params: Promise<{
    projectId: string;
  }>;
};

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/signin");
  }

  const { projectId } = await params;

  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      userId: session.user.id,
    },
    include: {
      goals: {
        orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      },
      tasks: {
        where: {
          parentId: null,
        },
        orderBy: [{ isDaily: "desc" }, { createdAt: "desc" }],
        include: {
          subtasks: {
            orderBy: { createdAt: "asc" },
          },
        },
      },
      calendarEvents: {
        orderBy: [{ startAt: "asc" }, { createdAt: "asc" }],
      },
      journalEntries: {
        orderBy: [{ entryDate: "desc" }, { createdAt: "desc" }],
      },
      _count: {
        select: {
          calendarEvents: true,
          goals: true,
          journalEntries: true,
          tasks: true,
        },
      },
    },
  });

  if (!project) {
    notFound();
  }

  const activeGoalsCount = project.goals.filter((goal) => goal.status === "ACTIVE").length;

  return (
    <AppShell>
      <ProjectDetailHeader
        activeGoalsCount={activeGoalsCount}
        project={{
          id: project.id,
          title: project.title,
          description: project.description,
          category: project.category,
          status: project.status,
          startDate: project.startDate?.toISOString() ?? null,
          endDate: project.endDate?.toISOString() ?? null,
        }}
      />

      <div className="space-y-6">
        <ProjectDetailWorkspace
          calendarEvents={project.calendarEvents.map((event) => ({
            id: event.id,
            title: event.title,
            category: event.category,
            startAt: event.startAt.toISOString(),
            endAt: event.endAt.toISOString(),
            location: event.location,
            meetingUrl: event.meetingUrl,
          }))}
          goals={project.goals.map((goal) => ({
            id: goal.id,
            title: goal.title,
            description: goal.description,
            category: goal.category,
            status: goal.status,
            targetDate: goal.targetDate?.toISOString() ?? null,
          }))}
          journalEntries={project.journalEntries.map((entry) => ({
            id: entry.id,
            title: entry.title,
            content: entry.content,
            category: entry.category,
            entryType: entry.entryType,
            entryDate: entry.entryDate.toISOString(),
          }))}
          projectCategory={project.category}
          projectId={project.id}
          tasks={project.tasks.map((task) => ({
            id: task.id,
            title: task.title,
            category: task.category,
            status: task.status,
            isDaily: task.isDaily,
            dueDate: task.dueDate?.toISOString() ?? null,
            subtasks: task.subtasks.map((subtask) => ({
              id: subtask.id,
              title: subtask.title,
              status: subtask.status,
            })),
          }))}
        />
      </div>
    </AppShell>
  );
}
