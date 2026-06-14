"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireCurrentUser } from "@/lib/auth/session";

export type JournalActionState = {
  error?: string;
  success?: boolean;
};

export async function saveJournalEntryAction(
  _prevState: JournalActionState,
  formData: FormData,
): Promise<JournalActionState> {
  const user = await requireCurrentUser();

  const entryId = String(formData.get("entryId") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const category = String(formData.get("category") ?? "LIFE");
  const entryType = String(formData.get("entryType") ?? "FREE_THOUGHT");
  const projectId = String(formData.get("projectId") ?? "").trim();

  if (!content) {
    return { error: "Please write something before saving your journal entry." };
  }

  const data = {
    title: title || null,
    content,
    category: category === "ACADEMIC" ? "ACADEMIC" : "LIFE",
    entryType:
      entryType === "ACADEMIC" ||
      entryType === "LIFE" ||
      entryType === "EMOTION" ||
      entryType === "FREE_THOUGHT"
        ? entryType
        : "FREE_THOUGHT",
    projectId: projectId || null,
  } as const;

  if (entryId) {
    const existingEntry = await prisma.journalEntry.findFirst({
      where: {
        id: entryId,
        userId: user.id,
      },
    });

    if (!existingEntry) {
      return { error: "Journal entry not found." };
    }

    await prisma.journalEntry.update({
      where: { id: existingEntry.id },
      data,
    });
  } else {
    await prisma.journalEntry.create({
      data: {
        userId: user.id,
        ...data,
      },
    });
  }

  revalidatePath("/journal");
  if (projectId) {
    revalidatePath(`/projects/${projectId}`);
  }
  revalidatePath("/projects");
  return { success: true };
}

export async function deleteJournalEntryAction(entryId: string) {
  const user = await requireCurrentUser();

  const existingEntry = await prisma.journalEntry.findFirst({
    where: {
      id: entryId,
      userId: user.id,
    },
  });

  if (!existingEntry) {
    throw new Error("Journal entry not found.");
  }

  await prisma.journalEntry.delete({
    where: { id: existingEntry.id },
  });

  revalidatePath("/journal");
  if (existingEntry.projectId) {
    revalidatePath(`/projects/${existingEntry.projectId}`);
  }
  revalidatePath("/projects");
}
