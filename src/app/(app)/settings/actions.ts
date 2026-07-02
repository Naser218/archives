"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function updateProfile(formData: FormData) {
  const session = await getSession();
  if (!session) throw new Error("Not authenticated");

  await prisma.user.update({
    where: { id: session.userId },
    data: {
      name: String(formData.get("name") || "").trim(),
      title: String(formData.get("title") || "") || null,
      phone: String(formData.get("phone") || "") || null,
    },
  });

  revalidatePath("/settings");
}

export async function changePassword(formData: FormData) {
  const session = await getSession();
  if (!session) throw new Error("Not authenticated");

  const currentPassword = String(formData.get("currentPassword") || "");
  const newPassword = String(formData.get("newPassword") || "");
  if (newPassword.length < 6) throw new Error("New password must be at least 6 characters");

  const user = await prisma.user.findUniqueOrThrow({ where: { id: session.userId } });
  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) throw new Error("Current password is incorrect");

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({ where: { id: session.userId }, data: { passwordHash } });

  revalidatePath("/settings");
}
