import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { TodoBoard } from "@/components/todo-board";
import { getCurrentSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export default async function TodoPage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/signin");
  }

  const [tasks, projects] = await Promise.all([
    prisma.task.findMany({
      where: {
        userId: session.user.id,
        parentId: null,
      },
      orderBy: [{ isDaily: "desc" }, { createdAt: "desc" }],
      include: {
        project: {
          select: {
            id: true,
            title: true,
          },
        },
        goal: {
          select: {
            id: true,
            title: true,
          },
        },
        subtasks: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            title: true,
            status: true,
          },
        },
      },
    }),
    prisma.project.findMany({
      where: { userId: session.user.id },
      orderBy: [{ category: "asc" }, { title: "asc" }],
      select: {
        id: true,
        title: true,
        category: true,
      },
    }),
  ]);

  const dailyTasks = tasks.filter((task) => task.isDaily);
  const longTermTasks = tasks.filter((task) => !task.isDaily);
  const completedDailyCount = dailyTasks.filter((task) => task.status === "DONE").length;
  const linkedTasksCount = tasks.filter((task) => Boolean(task.projectId)).length;

  return (
    <AppShell>
      <PageHeader
        badge={`Signed in as ${session.user.email}`}
        title="To-Do"
        description="Use daily tasks for immediate action, and use long-term tasks as larger containers with smaller steps underneath."
        stats={[
          { label: "Daily", value: `${dailyTasks.length} tasks` },
          { label: "Completed", value: `${completedDailyCount} checked` },
          { label: "Linked to projects", value: `${linkedTasksCount} items` },
        ]}
      />

      <TodoBoard
        dailyTasks={dailyTasks.map((task) => ({
          id: task.id,
          title: task.title,
          category: task.category,
          status: task.status,
          isDaily: task.isDaily,
          dueDate: task.dueDate?.toISOString() ?? null,
          projectId: task.projectId,
          projectTitle: task.project?.title ?? null,
          goalTitle: task.goal?.title ?? null,
          subtasks: [],
        }))}
        longTermTasks={longTermTasks.map((task) => ({
          id: task.id,
          title: task.title,
          category: task.category,
          status: task.status,
          isDaily: task.isDaily,
          dueDate: task.dueDate?.toISOString() ?? null,
          projectId: task.projectId,
          projectTitle: task.project?.title ?? null,
          goalTitle: task.goal?.title ?? null,
          subtasks: task.subtasks.map((subtask) => ({
            id: subtask.id,
            title: subtask.title,
            status: subtask.status,
          })),
        }))}
        projects={projects}
      />
    </AppShell>
  );
}
