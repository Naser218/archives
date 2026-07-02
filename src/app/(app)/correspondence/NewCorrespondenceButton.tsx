"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select, Textarea, SubmitButton } from "@/components/ui/Field";
import { createCorrespondence } from "./actions";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function NewCorrespondenceButton({
  departments,
  users,
  customers,
  dict,
}: {
  departments: { id: string; name: string }[];
  users: { id: string; name: string }[];
  customers: { id: string; name: string }[];
  dict: Dictionary;
}) {
  const [open, setOpen] = useState(false);
  const t = dict.correspondence;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 rounded-lg transition"
      >
        <Plus className="w-4 h-4" /> {t.newCorrespondence}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={t.newCorrespondenceTitle} width="max-w-xl">
        <form
          action={async (fd) => {
            await createCorrespondence(fd);
            setOpen(false);
          }}
        >
          <Field label={t.direction}>
            <Select name="direction" defaultValue="INCOMING">
              <option value="INCOMING">{t.incoming}</option>
              <option value="OUTGOING">{t.outgoing}</option>
            </Select>
          </Field>
          <Field label={t.subject} required>
            <Input name="subject" required placeholder={t.subjectPlaceholder} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t.from}>
              <Input name="fromParty" placeholder="Sender" />
            </Field>
            <Field label={t.to}>
              <Input name="toParty" placeholder="Recipient" />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t.department}>
              <Select name="departmentId" defaultValue="">
                <option value="">{dict.common.none}</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </Select>
            </Field>
            <Field label={t.assignTo}>
              <Select name="assignedToId" defaultValue="">
                <option value="">{dict.common.unassigned}</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label={t.relatedCustomer}>
            <Select name="customerId" defaultValue="">
              <option value="">{dict.common.none}</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </Field>
          <Field label={t.body}>
            <Textarea name="body" placeholder={t.bodyPlaceholder} />
          </Field>
          <SubmitButton>{t.logCorrespondence}</SubmitButton>
        </form>
      </Modal>
    </>
  );
}
