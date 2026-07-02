"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isAdmin } from "@/lib/roles";
import type { RoleName } from "@prisma/client";

async function assertAdmin() {
  const user = await getCurrentUser();
  if (!user || !isAdmin(user.role)) throw new Error("Not authorized");
  return user;
}

const AVATAR_COLORS = ["#2563EB", "#0F172A", "#22C55E", "#06B6D4", "#F59E0B", "#EF4444", "#64748B"];

export async function createUser(formData: FormData) {
  await assertAdmin();
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  if (!name || !email || password.length < 6) throw new Error("Name, email, and a password (6+ chars) are required");

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: (String(formData.get("role") || "SALES_EMPLOYEE")) as RoleName,
      title: String(formData.get("title") || "") || null,
      departmentId: String(formData.get("departmentId") || "") || null,
      avatarColor: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
    },
  });

  revalidatePath("/admin");
}

export async function updateUserRole(userId: string, role: RoleName) {
  await assertAdmin();
  await prisma.user.update({ where: { id: userId }, data: { role } });
  revalidatePath("/admin");
}

export async function toggleUserActive(userId: string, active: boolean) {
  await assertAdmin();
  await prisma.user.update({ where: { id: userId }, data: { active } });
  revalidatePath("/admin");
}

export async function createDepartment(formData: FormData) {
  await assertAdmin();
  const name = String(formData.get("name") || "").trim();
  if (!name) throw new Error("Name is required");
  await prisma.department.create({ data: { name } });
  revalidatePath("/admin");
}
