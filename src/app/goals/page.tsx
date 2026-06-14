import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { GoalsBoard } from "@/components/goals-board";
import { PageHeader } from "@/components/page-header";
import { getCurrentSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export default async function GoalsPage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/signin");
  }

  const [goals, projects] = await Promise.all([
    prisma.goal.findMany({
      where: {
        userId: session.user.id,
        parentId: null,
      },
      orderBy: [{ category: "asc" }, { createdAt: "desc" }],
      include: {
        project: {
          select: {
            title: true,
          },
        },
        subgoals: {
          orderBy: [{ createdAt: "asc" }],
          include: {
            project: {
              select: {
                title: true,
              },
            },
          },
        },
      },
    }),
    prisma.project.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        category: true,
      },
    }),
  ]);

  const academicCount = goals.filter((goal) => goal.category === "ACADEMIC").length;
  const lifeCount = goals.filter((goal) => goal.category === "LIFE").length;
  const activeCount = goals.filter((goal) => goal.status === "ACTIVE").length;

  return (
    <AppShell>
      <PageHeader
        badge={`Signed in as ${session.user.email}`}
        title="Goals"
        description="Track bigger directions for both academic life and personal life, then connect them to projects only when that relationship is actually helpful."
        stats={[
          { label: "Academic", value: `${academicCount} goals` },
          { label: "Life", value: `${lifeCount} goals` },
          { label: "Active", value: `${activeCount} goals` },
        ]}
      />

      <GoalsBoard
        goals={goals.map((goal) => ({
          id: goal.id,
          title: goal.title,
          description: goal.description,
          category: goal.category,
          status: goal.status,
          progress: goal.progress,
          targetDate: goal.targetDate?.toISOString() ?? null,
          projectId: goal.projectId,
          projectTitle: goal.project?.title ?? null,
          subgoals: goal.subgoals.map((subgoal) => ({
            id: subgoal.id,
            title: subgoal.title,
            description: subgoal.description,
            category: subgoal.category,
            status: subgoal.status,
            progress: subgoal.progress,
            targetDate: subgoal.targetDate?.toISOString() ?? null,
            projectId: subgoal.projectId,
            projectTitle: subgoal.project?.title ?? null,
          })),
        }))}
        projects={projects}
      />
    </AppShell>
  );
}
