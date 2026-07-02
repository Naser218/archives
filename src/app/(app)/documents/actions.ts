"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { saveUploadedFile } from "@/lib/storage";
import { isOcrSupported, runOcr } from "@/lib/ocr";

async function nextDocNumber() {
  const count = await prisma.document.count();
  return `DOC-${2000 + count + 1}`;
}

export async function uploadDocument(formData: FormData) {
  const session = await getSession();
  const file = formData.get("file") as File | null;
  const title = String(formData.get("title") || "").trim();
  if (!file || file.size === 0) throw new Error("A file is required");
  if (!title) throw new Error("Title is required");

  const customerId = String(formData.get("customerId") || "") || null;
  const contractId = String(formData.get("contractId") || "") || null;

  const { relativePath, size } = await saveUploadedFile(file, "documents");

  const document = await prisma.document.create({
    data: {
      number: await nextDocNumber(),
      title,
      category: String(formData.get("category") || "General"),
      departmentId: String(formData.get("departmentId") || "") || null,
      ownerId: session?.userId || null,
      customerId,
      contractId,
      status: "DRAFT",
      tags: String(formData.get("tags") || "") || null,
      filePath: relativePath,
      mimeType: file.type || null,
      size,
      currentVersion: 1,
      ocrStatus: isOcrSupported(file.type) ? "PENDING" : "SKIPPED",
    },
  });

  await prisma.documentVersion.create({
    data: { documentId: document.id, version: 1, filePath: relativePath, uploadedById: session?.userId, note: "Initial upload" },
  });

  if (customerId) {
    await prisma.activity.create({
      data: { customerId, type: "DOCUMENT", title: `Document uploaded: ${title}`, actorId: session?.userId },
    });
  }

  if (isOcrSupported(file.type)) {
    try {
      const text = await runOcr(relativePath);
      await prisma.document.update({ where: { id: document.id }, data: { ocrText: text, ocrStatus: "DONE" } });
    } catch {
      await prisma.document.update({ where: { id: document.id }, data: { ocrStatus: "FAILED" } });
    }
  }

  revalidatePath("/documents");
  redirect(`/documents/${document.id}`);
}

export async function uploadNewVersion(documentId: string, formData: FormData) {
  const session = await getSession();
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) throw new Error("A file is required");

  const doc = await prisma.document.findUniqueOrThrow({ where: { id: documentId } });
  const { relativePath, size } = await saveUploadedFile(file, "documents");
  const newVersion = doc.currentVersion + 1;

  await prisma.documentVersion.create({
    data: {
      documentId,
      version: newVersion,
      filePath: relativePath,
      uploadedById: session?.userId,
      note: String(formData.get("note") || "") || null,
    },
  });

  await prisma.document.update({
    where: { id: documentId },
    data: { filePath: relativePath, size, mimeType: file.type || null, currentVersion: newVersion, status: "DRAFT" },
  });

  revalidatePath(`/documents/${documentId}`);
}

export async function submitForApproval(documentId: string) {
  const session = await getSession();
  await prisma.document.update({ where: { id: documentId }, data: { status: "PENDING_APPROVAL" } });
  await prisma.documentApproval.create({
    data: { documentId, approverId: null, status: "PENDING" },
  });
  void session;
  revalidatePath(`/documents/${documentId}`);
}

export async function decideApproval(documentId: string, approvalId: string, decision: "APPROVED" | "REJECTED", comment: string) {
  const session = await getSession();
  await prisma.documentApproval.update({
    where: { id: approvalId },
    data: { status: decision, comment: comment || null, approverId: session?.userId },
  });
  const doc = await prisma.document.update({
    where: { id: documentId },
    data: { status: decision === "APPROVED" ? "APPROVED" : "REJECTED" },
    include: { customer: true },
  });

  if (doc.customerId) {
    await prisma.activity.create({
      data: {
        customerId: doc.customerId,
        type: "DOCUMENT",
        title: `Document ${decision === "APPROVED" ? "approved" : "rejected"}: ${doc.title}`,
        actorId: session?.userId,
      },
    });
  }

  revalidatePath(`/documents/${documentId}`);
}

export async function archiveDocument(documentId: string) {
  await prisma.document.update({ where: { id: documentId }, data: { status: "ARCHIVED" } });
  revalidatePath(`/documents/${documentId}`);
  revalidatePath("/documents");
}
