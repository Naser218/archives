"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import type { TaskStatus } from "@prisma/client";

export async function createTask(formData: FormData) {
  const session = await getSession();
  const title = String(formData.get("title") || "").trim();
  if (!title) throw new Error("Title is required");

  await prisma.task.create({
    data: {
      title,
      description: String(formData.get("description") || "") || null,
      assignedToId: String(formData.get("assignedToId") || "") || null,
      createdById: session?.userId || null,
      customerId: String(formData.get("customerId") || "") || null,
      dueDate: formData.get("dueDate") ? new Date(String(formData.get("dueDate"))) : null,
      priority: (String(formData.get("priority") || "MEDIUM")) as never,
      status: "TODO",
    },
  });

  revalidatePath("/tasks");
}

export async function updateTaskStatus(taskId: string, status: TaskStatus) {
  await prisma.task.update({ where: { id: taskId }, data: { status } });
  revalidatePath("/tasks");
}

export async function evaluateTask(taskId: string, rating: number) {
  await prisma.task.update({ where: { id: taskId }, data: { evaluation: rating, status: "EVALUATION" } });
  revalidatePath("/tasks");
}
