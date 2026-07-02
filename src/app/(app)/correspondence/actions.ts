"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import type { CorrespondenceStatus } from "@prisma/client";

async function nextNumber() {
  const count = await prisma.correspondence.count();
  return `COR-${4000 + count + 1}`;
}

export async function createCorrespondence(formData: FormData) {
  const session = await getSession();
  const subject = String(formData.get("subject") || "").trim();
  if (!subject) throw new Error("Subject is required");

  await prisma.correspondence.create({
    data: {
      number: await nextNumber(),
      direction: (String(formData.get("direction") || "INCOMING")) as never,
      subject,
      fromParty: String(formData.get("fromParty") || "") || null,
      toParty: String(formData.get("toParty") || "") || null,
      departmentId: String(formData.get("departmentId") || "") || null,
      assignedToId: String(formData.get("assignedToId") || "") || null,
      customerId: String(formData.get("customerId") || "") || null,
      body: String(formData.get("body") || "") || null,
      status: formData.get("assignedToId") ? "ASSIGNED" : "NEW",
    },
  });

  void session;
  revalidatePath("/correspondence");
}

export async function advanceStatus(id: string, status: CorrespondenceStatus) {
  await prisma.correspondence.update({ where: { id }, data: { status } });
  revalidatePath("/correspondence");
  revalidatePath(`/correspondence/${id}`);
}

export async function assignCorrespondence(id: string, formData: FormData) {
  const departmentId = String(formData.get("departmentId") || "") || null;
  const assignedToId = String(formData.get("assignedToId") || "") || null;
  await prisma.correspondence.update({
    where: { id },
    data: { departmentId, assignedToId, status: "ASSIGNED" },
  });
  revalidatePath("/correspondence");
  revalidatePath(`/correspondence/${id}`);
}
