"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select, Textarea, SubmitButton } from "@/components/ui/Field";
import { createContract } from "./actions";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function NewContractButton({ customers, dict }: { customers: { id: string; name: string }[]; dict: Dictionary }) {
  const [open, setOpen] = useState(false);
  const t = dict.contracts;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 rounded-lg transition"
      >
        <Plus className="w-4 h-4" /> {t.newContract}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={t.newContractTitle} width="max-w-xl">
        <form action={createContract}>
          <Field label={t.contractTitle} required>
            <Input name="title" required placeholder={t.contractTitlePlaceholder} />
          </Field>
          <Field label={t.customer} required>
            <Select name="customerId" required defaultValue="">
              <option value="" disabled>{t.selectCustomer}</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t.value}>
              <Input name="value" type="number" min="0" step="1000" defaultValue="0" />
            </Field>
            <Field label={t.currency}>
              <Select name="currency" defaultValue="USD">
                <option>USD</option>
                <option>EUR</option>
                <option>AED</option>
                <option>SAR</option>
              </Select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t.startDate}>
              <Input name="startDate" type="date" />
            </Field>
            <Field label={t.endDate}>
              <Input name="endDate" type="date" />
            </Field>
          </div>
          <Field label={t.terms}>
            <Textarea name="terms" placeholder={t.termsPlaceholder} />
          </Field>
          <SubmitButton>{t.createContract}</SubmitButton>
        </form>
      </Modal>
    </>
  );
}
