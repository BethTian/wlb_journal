"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireCurrentUser } from "@/lib/auth/session";

export type ProjectActionState = {
  error?: string;
  success?: boolean;
};

function normalizeCategory(value: string) {
  return value === "ACADEMIC" ? "ACADEMIC" : "LIFE";
}

function normalizeStatus(value: string) {
  if (value === "ON_HOLD" || value === "COMPLETED" || value === "ARCHIVED") {
    return value;
  }

  return "ACTIVE";
}

function parseDate(value: string) {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export async function saveProjectAction(
  _prevState: ProjectActionState,
  formData: FormData,
): Promise<ProjectActionState> {
  const user = await requireCurrentUser();

  const projectId = String(formData.get("projectId") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const category = normalizeCategory(String(formData.get("category") ?? "ACADEMIC"));
  const status = normalizeStatus(String(formData.get("status") ?? "ACTIVE"));
  const startDate = String(formData.get("startDate") ?? "").trim();
  const endDate = String(formData.get("endDate") ?? "").trim();

  if (!title) {
    return { error: "Please give this project a title." };
  }

  const parsedStartDate = parseDate(startDate);
  const parsedEndDate = parseDate(endDate);

  if (startDate && !parsedStartDate) {
    return { error: "Start date looks invalid." };
  }

  if (endDate && !parsedEndDate) {
    return { error: "End date looks invalid." };
  }

  if (parsedStartDate && parsedEndDate && parsedStartDate > parsedEndDate) {
    return { error: "End date should be after the start date." };
  }

  const data = {
    title,
    description: description || null,
    category,
    status,
    startDate: parsedStartDate,
    endDate: parsedEndDate,
  } as const;

  if (projectId) {
    const existingProject = await prisma.project.findFirst({
      where: {
        id: projectId,
        userId: user.id,
      },
    });

    if (!existingProject) {
      return { error: "Project not found." };
    }

    await prisma.project.update({
      where: { id: existingProject.id },
      data,
    });

    revalidatePath(`/projects/${existingProject.id}`);
  } else {
    await prisma.project.create({
      data: {
        userId: user.id,
        ...data,
      },
    });
  }

  revalidatePath("/projects");
  revalidatePath("/goals");
  revalidatePath("/journal");
  revalidatePath("/calendar");
  revalidatePath("/todo");
  return { success: true };
}

export async function deleteProjectAction(projectId: string) {
  const user = await requireCurrentUser();

  const existingProject = await prisma.project.findFirst({
    where: {
      id: projectId,
      userId: user.id,
    },
  });

  if (!existingProject) {
    throw new Error("Project not found.");
  }

  await prisma.project.delete({
    where: { id: existingProject.id },
  });

  revalidatePath(`/projects/${existingProject.id}`);
  revalidatePath("/projects");
  revalidatePath("/goals");
  revalidatePath("/journal");
  revalidatePath("/calendar");
  revalidatePath("/todo");
}
