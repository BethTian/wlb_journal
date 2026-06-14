"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireCurrentUser } from "@/lib/auth/session";

export type CalendarActionState = {
  error?: string;
  success?: boolean;
};

function normalizeCategory(value: string) {
  return value === "LIFE" ? "LIFE" : "ACADEMIC";
}

function buildDateTime(date: string, time: string) {
  if (!date || !time) {
    return null;
  }

  const parsed = new Date(`${date}T${time}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export async function saveCalendarEventAction(
  _prevState: CalendarActionState,
  formData: FormData,
): Promise<CalendarActionState> {
  const user = await requireCurrentUser();

  const eventId = String(formData.get("eventId") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const date = String(formData.get("date") ?? "").trim();
  const startTime = String(formData.get("startTime") ?? "").trim();
  const endTime = String(formData.get("endTime") ?? "").trim();
  const category = normalizeCategory(String(formData.get("category") ?? "ACADEMIC"));
  const projectId = String(formData.get("projectId") ?? "").trim();
  const location = String(formData.get("location") ?? "").trim();
  const meetingUrl = String(formData.get("meetingUrl") ?? "").trim();

  if (!title) {
    return { error: "Please give this event a title." };
  }

  const startAt = buildDateTime(date, startTime || "09:00");
  const endAt = buildDateTime(date, endTime || startTime || "10:00");

  if (!startAt || !endAt) {
    return { error: "Please choose a valid date and time." };
  }

  if (endAt < startAt) {
    return { error: "End time should be after start time." };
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

  const data = {
    title,
    category,
    startAt,
    endAt,
    projectId: projectId || null,
    location: location || null,
    meetingUrl: meetingUrl || null,
  } as const;

  if (eventId) {
    const existingEvent = await prisma.calendarEvent.findFirst({
      where: {
        id: eventId,
        userId: user.id,
      },
    });

    if (!existingEvent) {
      return { error: "Calendar event not found." };
    }

    await prisma.calendarEvent.update({
      where: { id: existingEvent.id },
      data,
    });
  } else {
    await prisma.calendarEvent.create({
      data: {
        userId: user.id,
        ...data,
      },
    });
  }

  revalidatePath("/calendar");
  if (projectId) {
    revalidatePath(`/projects/${projectId}`);
  }
  revalidatePath("/projects");
  return { success: true };
}

export async function deleteCalendarEventAction(eventId: string) {
  const user = await requireCurrentUser();

  const existingEvent = await prisma.calendarEvent.findFirst({
    where: {
      id: eventId,
      userId: user.id,
    },
  });

  if (!existingEvent) {
    throw new Error("Calendar event not found.");
  }

  await prisma.calendarEvent.delete({
    where: { id: existingEvent.id },
  });

  revalidatePath("/calendar");
  if (existingEvent.projectId) {
    revalidatePath(`/projects/${existingEvent.projectId}`);
  }
  revalidatePath("/projects");
}
