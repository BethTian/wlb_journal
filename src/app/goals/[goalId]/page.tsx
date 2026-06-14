import { notFound, redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { DashboardCard } from "@/components/dashboard-card";
import { GoalDetailHeader } from "@/components/goal-detail-header";
import { GoalDetailWorkspace } from "@/components/goal-detail-workspace";
import { getCurrentSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

type GoalDetailPageProps = {
  params: Promise<{
    goalId: string;
  }>;
};

export default async function GoalDetailPage({ params }: GoalDetailPageProps) {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/signin");
  }

  const { goalId } = await params;

  const goal = await prisma.goal.findFirst({
    where: {
      id: goalId,
      userId: session.user.id,
      parentId: null,
    },
    include: {
      project: {
        select: {
          title: true,
        },
      },
      subgoals: {
        orderBy: [{ createdAt: "asc" }],
        include: {
          tasks: {
            where: {
              parentId: null,
              isDaily: false,
            },
            orderBy: [{ status: "asc" }, { createdAt: "asc" }],
            include: {
              subtasks: {
                orderBy: { createdAt: "asc" },
                select: {
                  id: true,
                  title: true,
                  status: true,
                },
              },
            },
          },
        },
      },
    },
  });

  if (!goal) {
    notFound();
  }

  const projects = await prisma.project.findMany({
    where: {
      userId: session.user.id,
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      category: true,
    },
  });

  return (
    <AppShell>
      <GoalDetailHeader
        goal={{
          id: goal.id,
          title: goal.title,
          description: goal.description,
          category: goal.category,
          status: goal.status,
          targetDate: goal.targetDate?.toISOString() ?? null,
          projectId: goal.projectId,
        }}
        projects={projects}
        subgoalCount={goal.subgoals.length}
        linkedTaskCount={goal.subgoals.reduce((sum, subgoal) => sum + subgoal.tasks.length, 0)}
      />

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-6">
          <DashboardCard title="Overview" eyebrow="Goal details">
            <div className="space-y-4">
              <div className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
                  Category
                </p>
                <p className="mt-2 text-sm font-medium text-[var(--color-foreground)]">
                  {goal.category === "ACADEMIC" ? "Academic" : "Life"}
                </p>
              </div>

              <div className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
                  Target date
                </p>
                <p className="mt-2 text-sm font-medium text-[var(--color-foreground)]">
                  {goal.targetDate ? new Date(goal.targetDate).toLocaleDateString() : "No target date"}
                </p>
              </div>

              <div className="rounded-[1.5rem] bg-[var(--color-card-alt)] px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)]">
                  Project
                </p>
                <p className="mt-2 text-sm font-medium text-[var(--color-foreground)]">
                  {goal.project?.title ?? "No linked project"}
                </p>
              </div>
            </div>
          </DashboardCard>
        </div>

        <GoalDetailWorkspace
          goal={{
            id: goal.id,
            category: goal.category,
            projectId: goal.projectId,
            status: goal.status,
          }}
          subgoals={goal.subgoals.map((subgoal) => ({
            id: subgoal.id,
            title: subgoal.title,
            description: subgoal.description,
            category: subgoal.category,
            status: subgoal.status,
            targetDate: subgoal.targetDate?.toISOString() ?? null,
            projectId: subgoal.projectId,
            projectTitle: null,
            tasks: subgoal.tasks.map((task) => ({
              id: task.id,
              title: task.title,
              status: task.status,
              dueDate: task.dueDate?.toISOString() ?? null,
              subtasks: task.subtasks.map((subtask) => ({
                id: subtask.id,
                title: subtask.title,
                status: subtask.status,
              })),
            })),
          }))}
        />
      </div>
    </AppShell>
  );
}
