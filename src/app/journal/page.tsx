import { redirect } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { JournalBoard } from "@/components/journal-board";
import { PageHeader } from "@/components/page-header";
import { getCurrentSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";

export default async function JournalPage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/signin");
  }

  const [entries, projects] = await Promise.all([
    prisma.journalEntry.findMany({
      where: { userId: session.user.id },
      orderBy: [{ entryDate: "desc" }, { createdAt: "desc" }],
      include: {
        project: {
          select: {
            title: true,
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
      },
    }),
  ]);

  const thisWeekCount = entries.filter((entry) => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return entry.entryDate >= sevenDaysAgo;
  }).length;

  const academicCount = entries.filter((entry) => entry.entryType === "ACADEMIC").length;
  const linkedProjectCount = entries.filter((entry) => Boolean(entry.projectId)).length;

  return (
    <AppShell>
      <PageHeader
        badge={`Signed in as ${session.user.email}`}
        title="Journal"
        description="Write about research, life, emotions, or loose thoughts. Everything here belongs only to your account."
        stats={[
          { label: "This week", value: `${thisWeekCount} entries` },
          { label: "Academic", value: `${academicCount} notes` },
          { label: "Linked projects", value: `${linkedProjectCount} entries` },
        ]}
      />

      <JournalBoard
        entries={entries.map((entry) => ({
          id: entry.id,
          title: entry.title,
          content: entry.content,
          category: entry.category,
          entryType: entry.entryType,
          entryDate: entry.entryDate.toISOString(),
          projectTitle: entry.project?.title ?? null,
          projectId: entry.projectId,
        }))}
        projects={projects}
      />
    </AppShell>
  );
}
