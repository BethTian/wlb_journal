import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { PageHeader } from "@/components/page-header";
import { ProjectsBoard } from "@/components/projects-board";
import { getCurrentSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export default async function ProjectsPage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/signin");
  }

  const [projects, unlinkedGoals] = await Promise.all([
    prisma.project.findMany({
      where: { userId: session.user.id },
      orderBy: [{ category: "asc" }, { createdAt: "desc" }],
      include: {
        goals: {
          orderBy: [{ status: "asc" }, { createdAt: "desc" }],
          select: {
            id: true,
            title: true,
            status: true,
            category: true,
            targetDate: true,
          },
        },
        journalEntries: {
          orderBy: [{ entryDate: "desc" }, { createdAt: "desc" }],
          take: 2,
          select: {
            id: true,
            title: true,
            entryType: true,
            entryDate: true,
          },
        },
        _count: {
          select: {
            goals: true,
            journalEntries: true,
            tasks: true,
            calendarEvents: true,
          },
        },
      },
    }),
    prisma.goal.findMany({
      where: {
        userId: session.user.id,
        projectId: null,
      },
      orderBy: [{ category: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        title: true,
        status: true,
        category: true,
        targetDate: true,
      },
    }),
  ]);

  const academicProjectsCount = projects.filter((project) => project.category === "ACADEMIC").length;
  const lifeProjectsCount = projects.filter((project) => project.category === "LIFE").length;
  const linkedGoalsCount = projects.reduce((total, project) => total + project.goals.length, 0);

  return (
    <AppShell>
      <PageHeader
        badge={`Signed in as ${session.user.email}`}
        title="Projects"
        description="Use projects as the place where academic plans or life themes gather their goals, reflections, and the work that belongs together."
        stats={[
          { label: "Projects", value: `${projects.length} spaces` },
          { label: "Linked goals", value: `${linkedGoalsCount} goals` },
          { label: "Standalone goals", value: `${unlinkedGoals.length} goals` },
        ]}
      />

      <ProjectsBoard
        academicProjectsCount={academicProjectsCount}
        lifeProjectsCount={lifeProjectsCount}
        projects={projects.map((project) => ({
          id: project.id,
          title: project.title,
          description: project.description,
          category: project.category,
          status: project.status,
          startDate: project.startDate?.toISOString() ?? null,
          endDate: project.endDate?.toISOString() ?? null,
          goalCount: project._count.goals,
          journalCount: project._count.journalEntries,
          taskCount: project._count.tasks,
        }))}
        unlinkedGoals={unlinkedGoals.map((goal) => ({
          id: goal.id,
          title: goal.title,
          status: goal.status,
          category: goal.category,
          targetDate: goal.targetDate?.toISOString() ?? null,
        }))}
      />
    </AppShell>
  );
}
