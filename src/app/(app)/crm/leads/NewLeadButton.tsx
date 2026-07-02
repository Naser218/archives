"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select, Textarea, SubmitButton } from "@/components/ui/Field";
import { createLead } from "./actions";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function NewLeadButton({
  customers,
  users,
  dict,
}: {
  customers: { id: string; name: string }[];
  users: { id: string; name: string }[];
  dict: Dictionary;
}) {
  const [open, setOpen] = useState(false);
  const t = dict.leads;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 rounded-lg transition"
      >
        <Plus className="w-4 h-4" /> {t.newLead}
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={t.newLeadTitle}
        width="max-w-xl"
      >
        <form
          action={async (fd) => {
            await createLead(fd);
            setOpen(false);
          }}
        >
          <Field label={t.formTitle} required>
            <Input name="title" required placeholder={t.formTitlePlaceholder} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t.customer}>
              <Select name="customerId" defaultValue="">
                <option value="">{dict.common.none}</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </Field>
            <Field label={t.owner}>
              <Select name="ownerId" defaultValue="">
                <option value="">{dict.common.unassigned}</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <Field label={t.value}>
              <Input name="value" type="number" min="0" step="1000" defaultValue="0" />
            </Field>
            <Field label={t.source}>
              <Select name="source" defaultValue="Website">
                <option>Website</option>
                <option>Referral</option>
                <option>Cold Call</option>
                <option>Event</option>
                <option>Partner</option>
              </Select>
            </Field>
            <Field label={t.stage}>
              <Select name="stage" defaultValue="LEAD">
                <option value="LEAD">{dict.statuses.LEAD}</option>
                <option value="QUALIFIED">{dict.statuses.QUALIFIED}</option>
                <option value="OPPORTUNITY">{dict.statuses.OPPORTUNITY}</option>
                <option value="PROPOSAL">{dict.statuses.PROPOSAL}</option>
                <option value="NEGOTIATION">{dict.statuses.NEGOTIATION}</option>
              </Select>
            </Field>
          </div>
          <Field label={t.expectedCloseDate}>
            <Input name="expectedCloseDate" type="date" />
          </Field>
          <Field label={t.notes}>
            <Textarea name="notes" placeholder={t.notesPlaceholder} />
          </Field>
          <SubmitButton>{t.createLead}</SubmitButton>
        </form>
      </Modal>
    </>
  );
}
