"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import type { LeadStage } from "@prisma/client";

export async function createLead(formData: FormData) {
  const session = await getSession();
  const title = String(formData.get("title") || "").trim();
  if (!title) throw new Error("Title is required");

  const customerId = String(formData.get("customerId") || "") || null;

  const lead = await prisma.lead.create({
    data: {
      title,
      source: String(formData.get("source") || "") || null,
      value: Number(formData.get("value") || 0),
      currency: String(formData.get("currency") || "USD"),
      stage: (String(formData.get("stage") || "LEAD")) as LeadStage,
      customerId,
      ownerId: String(formData.get("ownerId") || "") || session?.userId || null,
      expectedCloseDate: formData.get("expectedCloseDate") ? new Date(String(formData.get("expectedCloseDate"))) : null,
      notes: String(formData.get("notes") || "") || null,
    },
  });

  if (customerId) {
    await prisma.activity.create({
      data: { customerId, type: "PROPOSAL", title: `New opportunity created: ${lead.title}`, actorId: session?.userId },
    });
  }

  revalidatePath("/crm/leads");
  revalidatePath("/crm/sales");
}

export async function updateLeadStage(leadId: string, stage: LeadStage) {
  const session = await getSession();
  const lead = await prisma.lead.update({ where: { id: leadId }, data: { stage }, include: { customer: true } });

  if (lead.customerId) {
    await prisma.activity.create({
      data: {
        customerId: lead.customerId,
        type: "PROPOSAL",
        title: `Opportunity "${lead.title}" moved to ${stage.replaceAll("_", " ")}`,
        actorId: session?.userId,
      },
    });
  }

  revalidatePath("/crm/leads");
  revalidatePath("/crm/sales");
}
