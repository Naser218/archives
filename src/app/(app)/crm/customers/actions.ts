"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

async function nextCustomerCode() {
  const count = await prisma.customer.count();
  return `CUST-${1000 + count + 1}`;
}

export async function createCustomer(formData: FormData) {
  const session = await getSession();
  const name = String(formData.get("name") || "").trim();
  if (!name) throw new Error("Name is required");

  const customer = await prisma.customer.create({
    data: {
      code: await nextCustomerCode(),
      name,
      type: String(formData.get("type") || "Company"),
      industry: String(formData.get("industry") || "") || null,
      email: String(formData.get("email") || "") || null,
      phone: String(formData.get("phone") || "") || null,
      address: String(formData.get("address") || "") || null,
      website: String(formData.get("website") || "") || null,
      status: (String(formData.get("status") || "PROSPECT")) as never,
      accountManagerId: String(formData.get("accountManagerId") || "") || null,
    },
  });

  await prisma.activity.create({
    data: {
      customerId: customer.id,
      type: "CREATED",
      title: "Customer record created",
      actorId: session?.userId,
    },
  });

  revalidatePath("/crm/customers");
  redirect(`/crm/customers/${customer.id}`);
}

export async function updateCustomer(customerId: string, formData: FormData) {
  const session = await getSession();
  await prisma.customer.update({
    where: { id: customerId },
    data: {
      name: String(formData.get("name") || "").trim(),
      type: String(formData.get("type") || "Company"),
      industry: String(formData.get("industry") || "") || null,
      email: String(formData.get("email") || "") || null,
      phone: String(formData.get("phone") || "") || null,
      address: String(formData.get("address") || "") || null,
      website: String(formData.get("website") || "") || null,
      status: (String(formData.get("status") || "PROSPECT")) as never,
      accountManagerId: String(formData.get("accountManagerId") || "") || null,
    },
  });
  await prisma.activity.create({
    data: { customerId, type: "NOTE", title: "Customer information updated", actorId: session?.userId },
  });
  revalidatePath(`/crm/customers/${customerId}`);
  revalidatePath("/crm/customers");
}

export async function addContact(customerId: string, formData: FormData) {
  const session = await getSession();
  const name = String(formData.get("name") || "").trim();
  if (!name) throw new Error("Name is required");

  await prisma.contact.create({
    data: {
      customerId,
      name,
      position: String(formData.get("position") || "") || null,
      phone: String(formData.get("phone") || "") || null,
      email: String(formData.get("email") || "") || null,
      isPrimary: formData.get("isPrimary") === "on",
    },
  });
  await prisma.activity.create({
    data: { customerId, type: "NOTE", title: `New contact added: ${name}`, actorId: session?.userId },
  });
  revalidatePath(`/crm/customers/${customerId}`);
}

export async function addNote(customerId: string, formData: FormData) {
  const session = await getSession();
  const body = String(formData.get("body") || "").trim();
  if (!body) throw new Error("Note body is required");

  await prisma.note.create({ data: { customerId, authorId: session?.userId, body } });
  await prisma.activity.create({
    data: { customerId, type: "NOTE", title: "Note added", actorId: session?.userId },
  });
  revalidatePath(`/crm/customers/${customerId}`);
}
