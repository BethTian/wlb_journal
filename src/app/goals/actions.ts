"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireCurrentUser } from "@/lib/auth/session";

export type GoalActionState = {
  error?: string;
  success?: boolean;
};

function normalizeCategory(value: string) {
  return value === "ACADEMIC" ? ("ACADEMIC" as const) : ("LIFE" as const);
}

function normalizeStatus(value: string) {
  if (value === "ACTIVE" || value === "COMPLETED" || value === "PAUSED") {
    return value;
  }

  return "NOT_STARTED";
}

async function syncParentGoalProgress(userId: string, parentId: string | null) {
  if (!parentId) {
    return;
  }

  const parentGoal = await prisma.goal.findFirst({
    where: {
      id: parentId,
      userId,
    },
    include: {
      subgoals: {
        select: {
          progress: true,
        },
      },
    },
  });

  if (!parentGoal || parentGoal.subgoals.length === 0) {
    return;
  }

  const totalProgress = parentGoal.subgoals.reduce((sum, subgoal) => sum + subgoal.progress, 0);
  const averagedProgress = Math.round(totalProgress / parentGoal.subgoals.length);

  await prisma.goal.update({
    where: { id: parentGoal.id },
    data: {
      progress: averagedProgress,
    },
  });
}

export async function saveGoalAction(
  _prevState: GoalActionState,
  formData: FormData,
): Promise<GoalActionState> {
  const user = await requireCurrentUser();

  const goalId = String(formData.get("goalId") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const category = normalizeCategory(String(formData.get("category") ?? "LIFE"));
  const status = normalizeStatus(String(formData.get("status") ?? "NOT_STARTED"));
  const progressInput = String(formData.get("progress") ?? "").trim();
  const targetDate = String(formData.get("targetDate") ?? "").trim();
  const projectId = String(formData.get("projectId") ?? "").trim();
  const parentId = String(formData.get("parentId") ?? "").trim();

  if (!title) {
    return { error: "Please give this goal a title." };
  }

  const parsedTargetDate = targetDate ? new Date(targetDate) : null;

  if (parsedTargetDate && Number.isNaN(parsedTargetDate.getTime())) {
    return { error: "Target date looks invalid." };
  }

  if (projectId) {
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        userId: user.id,
      },
    });

    if (!project) {
      return { error: "Selected project was not found." };
    }
  }

  let resolvedCategory = category;
  let resolvedProjectId = projectId || null;
  let resolvedParentId = parentId || null;

  const existingGoal = goalId
    ? await prisma.goal.findFirst({
        where: {
          id: goalId,
          userId: user.id,
        },
      })
    : null;

  if (parentId) {
    const parentGoal = await prisma.goal.findFirst({
      where: {
        id: parentId,
        userId: user.id,
        parentId: null,
      },
    });

    if (!parentGoal) {
      return { error: "Parent goal was not found." };
    }

    resolvedCategory = parentGoal.category;
    resolvedProjectId = projectId ? projectId : parentGoal.projectId;
  }

  if (!parentId && existingGoal?.parentId) {
    resolvedParentId = existingGoal.parentId;
  }

  let progress = existingGoal?.progress ?? 0;

  if (progressInput) {
    const parsedProgress = Number(progressInput);
    const normalizedProgress = Number.isFinite(parsedProgress)
      ? Math.min(100, Math.max(0, Math.round(parsedProgress)))
      : NaN;

    if (Number.isNaN(normalizedProgress)) {
      return { error: "Progress should be a number between 0 and 100." };
    }

    progress = normalizedProgress;
  }

  const data = {
    title,
    description: description || null,
    category: resolvedCategory,
    status,
    progress,
    targetDate: parsedTargetDate,
    projectId: resolvedProjectId,
    parentId: resolvedParentId,
  } as const;

  if (goalId) {
    if (!existingGoal) {
      return { error: "Goal not found." };
    }

    await prisma.goal.update({
      where: { id: existingGoal.id },
      data,
    });

    await syncParentGoalProgress(user.id, existingGoal.parentId ?? (parentId || null));
    revalidatePath(`/goals/${existingGoal.id}`);
  } else {
    const createdGoal = await prisma.goal.create({
      data: {
        userId: user.id,
        ...data,
      },
    });

    await syncParentGoalProgress(user.id, createdGoal.parentId);
    revalidatePath(`/goals/${createdGoal.id}`);
  }

  if (!parentId && goalId) {
    await syncParentGoalProgress(user.id, goalId);
  }

  revalidatePath("/goals");
  if (resolvedProjectId) {
    revalidatePath(`/projects/${resolvedProjectId}`);
  }
  revalidatePath("/projects");
  return { success: true };
}

export async function deleteGoalAction(goalId: string) {
  const user = await requireCurrentUser();

  const existingGoal = await prisma.goal.findFirst({
    where: {
      id: goalId,
      userId: user.id,
    },
  });

  if (!existingGoal) {
    throw new Error("Goal not found.");
  }

  await prisma.goal.delete({
    where: { id: existingGoal.id },
  });

  await syncParentGoalProgress(user.id, existingGoal.parentId);

  revalidatePath("/goals");
  revalidatePath(`/goals/${existingGoal.id}`);
  if (existingGoal.projectId) {
    revalidatePath(`/projects/${existingGoal.projectId}`);
  }
  revalidatePath("/projects");
}
