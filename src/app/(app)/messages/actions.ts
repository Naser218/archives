"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function startConversation(otherUserId: string): Promise<string> {
  const session = await getSession();
  if (!session) throw new Error("Not authenticated");
  if (otherUserId === session.userId) throw new Error("Cannot message yourself");

  const existing = await prisma.conversation.findFirst({
    where: {
      isGroup: false,
      AND: [
        { participants: { some: { userId: session.userId } } },
        { participants: { some: { userId: otherUserId } } },
      ],
    },
  });
  if (existing) return existing.id;

  const conversation = await prisma.conversation.create({
    data: {
      isGroup: false,
      participants: {
        create: [{ userId: session.userId }, { userId: otherUserId }],
      },
    },
  });

  revalidatePath("/messages");
  return conversation.id;
}

export async function sendMessage(conversationId: string, formData: FormData) {
  const session = await getSession();
  if (!session) throw new Error("Not authenticated");

  const body = String(formData.get("body") || "").trim();
  if (!body) return;

  await prisma.message.create({
    data: { conversationId, senderId: session.userId, body },
  });

  await prisma.conversationParticipant.update({
    where: { conversationId_userId: { conversationId, userId: session.userId } },
    data: { lastReadAt: new Date(), unreadCount: 0 },
  });

  await prisma.conversationParticipant.updateMany({
    where: { conversationId, userId: { not: session.userId } },
    data: { unreadCount: { increment: 1 } },
  });

  revalidatePath("/messages");
}

export async function markConversationRead(conversationId: string) {
  const session = await getSession();
  if (!session) return;

  await prisma.conversationParticipant.updateMany({
    where: { conversationId, userId: session.userId },
    data: { unreadCount: 0, lastReadAt: new Date() },
  });

  revalidatePath("/messages");
}
