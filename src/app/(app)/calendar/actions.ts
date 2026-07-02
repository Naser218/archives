"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function createMeeting(formData: FormData) {
  const session = await getSession();
  const title = String(formData.get("title") || "").trim();
  const date = String(formData.get("date") || "");
  const startTimeStr = String(formData.get("startTime") || "09:00");
  const endTimeStr = String(formData.get("endTime") || "10:00");
  if (!title || !date) throw new Error("Title and date are required");

  const startTime = new Date(`${date}T${startTimeStr}`);
  const endTime = new Date(`${date}T${endTimeStr}`);
  const customerId = String(formData.get("customerId") || "") || null;

  const meeting = await prisma.meeting.create({
    data: {
      title,
      customerId,
      organizerId: session?.userId || null,
      location: String(formData.get("location") || "") || null,
      startTime,
      endTime,
      notes: String(formData.get("notes") || "") || null,
    },
  });

  if (session?.userId) {
    await prisma.meetingParticipant.create({ data: { meetingId: meeting.id, userId: session.userId } });
  }

  if (customerId) {
    await prisma.activity.create({
      data: { customerId, type: "MEETING", title: `Meeting scheduled: ${title}`, actorId: session?.userId, createdAt: startTime },
    });
  }

  revalidatePath("/calendar");
  revalidatePath("/dashboard");
}
