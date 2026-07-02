"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

async function nextContractNumber() {
  const count = await prisma.contract.count();
  return `CTR-${3000 + count + 1}`;
}

async function logActivity(customerId: string, title: string, actorId?: string) {
  await prisma.activity.create({ data: { customerId, type: "CONTRACT", title, actorId } });
}

export async function createContract(formData: FormData) {
  const session = await getSession();
  const title = String(formData.get("title") || "").trim();
  const customerId = String(formData.get("customerId") || "");
  if (!title || !customerId) throw new Error("Title and customer are required");

  const contract = await prisma.contract.create({
    data: {
      number: await nextContractNumber(),
      title,
      customerId,
      ownerId: session?.userId || null,
      value: Number(formData.get("value") || 0),
      currency: String(formData.get("currency") || "USD"),
      startDate: formData.get("startDate") ? new Date(String(formData.get("startDate"))) : null,
      endDate: formData.get("endDate") ? new Date(String(formData.get("endDate"))) : null,
      terms: String(formData.get("terms") || "") || null,
      status: "DRAFT",
    },
  });

  await logActivity(customerId, `Contract created: ${contract.title}`, session?.userId);
  revalidatePath("/contracts");
  redirect(`/contracts/${contract.id}`);
}

export async function sendForLegalReview(contractId: string) {
  const session = await getSession();
  const contract = await prisma.contract.update({ where: { id: contractId }, data: { status: "LEGAL_REVIEW" } });
  await prisma.contractApproval.create({ data: { contractId, step: "LEGAL_REVIEW", status: "PENDING" } });
  await logActivity(contract.customerId, `Contract sent for legal review: ${contract.title}`, session?.userId);
  revalidatePath(`/contracts/${contractId}`);
}

export async function decideLegalReview(contractId: string, approvalId: string, decision: "APPROVED" | "REJECTED", comment: string) {
  const session = await getSession();
  await prisma.contractApproval.update({ where: { id: approvalId }, data: { status: decision, comment: comment || null, approverId: session?.userId } });

  const contract = await prisma.contract.update({
    where: { id: contractId },
    data: { status: decision === "APPROVED" ? "MANAGEMENT_APPROVAL" : "DRAFT" },
  });

  if (decision === "APPROVED") {
    await prisma.contractApproval.create({ data: { contractId, step: "MANAGEMENT_APPROVAL", status: "PENDING" } });
  }
  await logActivity(contract.customerId, `Legal review ${decision.toLowerCase()}: ${contract.title}`, session?.userId);
  revalidatePath(`/contracts/${contractId}`);
}

export async function decideManagementApproval(contractId: string, approvalId: string, decision: "APPROVED" | "REJECTED", comment: string) {
  const session = await getSession();
  await prisma.contractApproval.update({ where: { id: approvalId }, data: { status: decision, comment: comment || null, approverId: session?.userId } });

  const contract = await prisma.contract.update({
    where: { id: contractId },
    data: { status: decision === "APPROVED" ? "SIGNATURE" : "DRAFT" },
  });

  await logActivity(contract.customerId, `Management approval ${decision.toLowerCase()}: ${contract.title}`, session?.userId);
  revalidatePath(`/contracts/${contractId}`);
}

export async function signContract(contractId: string, formData: FormData) {
  const session = await getSession();
  const signedByName = String(formData.get("signedByName") || "").trim();
  const signatureDataUrl = String(formData.get("signatureDataUrl") || "");
  if (!signedByName) throw new Error("Signatory name is required");

  const contract = await prisma.contract.update({
    where: { id: contractId },
    data: { status: "ACTIVE", signedByName, signatureDataUrl: signatureDataUrl || "typed-signature", signedAt: new Date() },
  });

  await logActivity(contract.customerId, `Contract electronically signed by ${signedByName}: ${contract.title}`, session?.userId);
  revalidatePath(`/contracts/${contractId}`);
}

export async function markRenewalReminder(contractId: string) {
  const session = await getSession();
  const contract = await prisma.contract.update({ where: { id: contractId }, data: { status: "RENEWAL_REMINDER" } });
  await logActivity(contract.customerId, `Renewal reminder triggered: ${contract.title}`, session?.userId);
  revalidatePath(`/contracts/${contractId}`);
}

export async function markExpired(contractId: string) {
  const session = await getSession();
  const contract = await prisma.contract.update({ where: { id: contractId }, data: { status: "EXPIRED" } });
  await logActivity(contract.customerId, `Contract expired: ${contract.title}`, session?.userId);
  revalidatePath(`/contracts/${contractId}`);
}

export async function archiveContract(contractId: string) {
  const session = await getSession();
  const contract = await prisma.contract.update({ where: { id: contractId }, data: { status: "ARCHIVED" } });
  await logActivity(contract.customerId, `Contract archived: ${contract.title}`, session?.userId);
  revalidatePath(`/contracts/${contractId}`);
  revalidatePath("/contracts");
}
