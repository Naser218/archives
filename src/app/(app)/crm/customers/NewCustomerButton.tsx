"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select, SubmitButton } from "@/components/ui/Field";
import { createCustomer } from "./actions";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function NewCustomerButton({ managers, dict }: { managers: { id: string; name: string }[]; dict: Dictionary }) {
  const [open, setOpen] = useState(false);
  const t = dict.customers;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 rounded-lg transition"
      >
        <Plus className="w-4 h-4" /> {t.newCustomer}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={t.newCustomer}>
        <form action={createCustomer} className="space-y-0">
          <Field label={t.form.name} required>
            <Input name="name" required placeholder={t.form.namePlaceholder} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t.form.type}>
              <Select name="type" defaultValue="Company">
                <option value="Company">{t.form.typeCompany}</option>
                <option value="Individual">{t.form.typeIndividual}</option>
              </Select>
            </Field>
            <Field label={t.form.status}>
              <Select name="status" defaultValue="PROSPECT">
                <option value="PROSPECT">{dict.statuses.PROSPECT}</option>
                <option value="ACTIVE">{dict.statuses.ACTIVE}</option>
                <option value="INACTIVE">{dict.statuses.INACTIVE}</option>
              </Select>
            </Field>
          </div>
          <Field label={t.form.industry}>
            <Input name="industry" placeholder={t.form.industryPlaceholder} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t.form.email}>
              <Input name="email" type="email" placeholder="contact@company.com" />
            </Field>
            <Field label={t.form.phone}>
              <Input name="phone" placeholder="+971 4 000 0000" />
            </Field>
          </div>
          <Field label={t.form.website}>
            <Input name="website" placeholder="https://" />
          </Field>
          <Field label={t.form.address}>
            <Input name="address" placeholder="Street, City, Country" />
          </Field>
          <Field label={t.form.accountManager}>
            <Select name="accountManagerId" defaultValue="">
              <option value="">{dict.common.unassigned}</option>
              {managers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </Select>
          </Field>
          <SubmitButton>{t.newCustomer}</SubmitButton>
        </form>
      </Modal>
    </>
  );
}
