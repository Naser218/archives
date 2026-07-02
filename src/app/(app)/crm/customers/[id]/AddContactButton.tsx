"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, SubmitButton } from "@/components/ui/Field";
import { addContact } from "../actions";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function AddContactButton({ customerId, dict }: { customerId: string; dict: Dictionary }) {
  const [open, setOpen] = useState(false);
  const action = addContact.bind(null, customerId);
  const t = dict.customerDetail;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:bg-blue-50 px-3 py-1.5 rounded-lg transition"
      >
        <Plus className="w-3.5 h-3.5" /> {t.addContact}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={t.addContactTitle}>
        <form
          action={async (fd) => {
            await action(fd);
            setOpen(false);
          }}
        >
          <Field label={t.fullName} required>
            <Input name="name" required placeholder="Jane Doe" />
          </Field>
          <Field label={t.position}>
            <Input name="position" placeholder="Procurement Manager" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t.phone}>
              <Input name="phone" placeholder="+971 50 000 0000" />
            </Field>
            <Field label={t.email}>
              <Input name="email" type="email" placeholder="jane@company.com" />
            </Field>
          </div>
          <label className="flex items-center gap-2 mb-4 text-sm text-[var(--text-primary)]">
            <input type="checkbox" name="isPrimary" className="rounded border-[var(--border-default)]" />
            {t.primaryContact}
          </label>
          <SubmitButton>{t.addContact}</SubmitButton>
        </form>
      </Modal>
    </>
  );
}
