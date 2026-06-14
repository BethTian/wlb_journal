"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireCurrentUser } from "@/lib/auth/session";

export type TaskActionState = {
  error?: string;
  success?: boolean;
};

function normalizeCategory(value: string) {
  return value === "LIFE" ? "LIFE" : "ACADEMIC";
}

function parseDate(value: string) {
  if (!value) {
    return null;
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

async function validateProject(userId: string, projectId: string) {
  if (!projectId) {
    return true;
  }

  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      userId,
    },
  });

  return Boolean(project);
}

async function validateGoal(userId: string, goalId: string) {
  if (!goalId) {
    return true;
  }

  const goal = await prisma.goal.findFirst({
    where: {
      id: goalId,
      userId,
    },
  });

  return Boolean(goal);
}

export async function createTaskAction(
  _prevState: TaskActionState,
  formData: FormData,
): Promise<TaskActionState> {
  const user = await requireCurrentUser();

  const title = String(formData.get("title") ?? "").trim();
  const category = normalizeCategory(String(formData.get("category") ?? "ACADEMIC"));
  const projectId = String(formData.get("projectId") ?? "").trim();
  const goalId = String(formData.get("goalId") ?? "").trim();
  const isDaily = String(formData.get("isDaily") ?? "false") === "true";
  const dueDateInput = String(formData.get("dueDate") ?? "").trim();
  const firstSubtask = String(formData.get("firstSubtask") ?? "").trim();

  if (!title) {
    return { error: "Please give this task a title." };
  }

  if (!(await validateProject(user.id, projectId))) {
    return { error: "Selected project was not found." };
  }

  if (!(await validateGoal(user.id, goalId))) {
    return { error: "Selected goal was not found." };
  }

  const dueDate = parseDate(dueDateInput);

  if (dueDateInput && !dueDate) {
    return { error: "Deadline looks invalid." };
  }

  await prisma.task.create({
    data: {
      userId: user.id,
      projectId: projectId || null,
      goalId: goalId || null,
      title,
      category,
      isDaily,
      dueDate,
      status: "TODO",
      subtasks:
        !isDaily && firstSubtask
          ? {
              create: {
                userId: user.id,
                projectId: projectId || null,
                goalId: goalId || null,
                title: firstSubtask,
                category,
                isDaily: false,
                status: "TODO",
              },
            }
          : undefined,
    },
  });

  revalidatePath("/todo");
  if (projectId) {
    revalidatePath(`/projects/${projectId}`);
  }
  if (goalId) {
    revalidatePath(`/goals/${goalId}`);
  }
  revalidatePath("/projects");
  return { success: true };
}

export async function toggleTaskAction(taskId: string) {
  const user = await requireCurrentUser();

  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      userId: user.id,
    },
  });

  if (!task) {
    throw new Error("Task not found.");
  }

  const nextStatus = task.status === "DONE" ? "TODO" : "DONE";

  await prisma.task.update({
    where: { id: task.id },
    data: {
      status: nextStatus,
      completedAt: nextStatus === "DONE" ? new Date() : null,
    },
  });

  revalidatePath("/todo");
  if (task.projectId) {
    revalidatePath(`/projects/${task.projectId}`);
  }
  if (task.goalId) {
    revalidatePath(`/goals/${task.goalId}`);
  }
  revalidatePath("/projects");
}

export async function updateTaskTitleAction(taskId: string, title: string) {
  const user = await requireCurrentUser();
  const trimmed = title.trim();

  if (!trimmed) {
    return;
  }

  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      userId: user.id,
    },
  });

  if (!task) {
    throw new Error("Task not found.");
  }

  await prisma.task.update({
    where: { id: task.id },
    data: { title: trimmed },
  });

  revalidatePath("/todo");
  if (task.projectId) {
    revalidatePath(`/projects/${task.projectId}`);
  }
  if (task.goalId) {
    revalidatePath(`/goals/${task.goalId}`);
  }
  revalidatePath("/projects");
}

export async function deleteTaskAction(taskId: string) {
  const user = await requireCurrentUser();

  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      userId: user.id,
    },
  });

  if (!task) {
    throw new Error("Task not found.");
  }

  await prisma.task.delete({
    where: { id: task.id },
  });

  revalidatePath("/todo");
  if (task.projectId) {
    revalidatePath(`/projects/${task.projectId}`);
  }
  if (task.goalId) {
    revalidatePath(`/goals/${task.goalId}`);
  }
  revalidatePath("/projects");
}

export async function addSubtaskAction(
  _prevState: TaskActionState,
  formData: FormData,
): Promise<TaskActionState> {
  const user = await requireCurrentUser();

  const parentId = String(formData.get("parentId") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();

  if (!title) {
    return { error: "Please write a subtask first." };
  }

  const parentTask = await prisma.task.findFirst({
    where: {
      id: parentId,
      userId: user.id,
      parentId: null,
      isDaily: false,
    },
  });

  if (!parentTask) {
    return { error: "Parent task was not found." };
  }

  await prisma.task.create({
    data: {
      userId: user.id,
      projectId: parentTask.projectId,
      goalId: parentTask.goalId,
      parentId: parentTask.id,
      title,
      category: parentTask.category,
      isDaily: false,
      status: "TODO",
    },
  });

  revalidatePath("/todo");
  if (parentTask.projectId) {
    revalidatePath(`/projects/${parentTask.projectId}`);
  }
  if (parentTask.goalId) {
    revalidatePath(`/goals/${parentTask.goalId}`);
  }
  revalidatePath("/projects");
  return { success: true };
}
