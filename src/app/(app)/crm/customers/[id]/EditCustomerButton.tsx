"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select, SubmitButton } from "@/components/ui/Field";
import { updateCustomer } from "../actions";
import type { Customer } from "@prisma/client";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function EditCustomerButton({
  customer,
  managers,
  dict,
}: {
  customer: Customer;
  managers: { id: string; name: string }[];
  dict: Dictionary;
}) {
  const [open, setOpen] = useState(false);
  const action = updateCustomer.bind(null, customer.id);
  const t = dict.customers.form;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-xs font-medium border border-[var(--border-default)] hover:bg-[var(--bg-subtle)] px-3 py-1.5 rounded-lg transition text-[var(--text-primary)]"
      >
        <Pencil className="w-3.5 h-3.5" /> {dict.customerDetail.edit}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={dict.customerDetail.editTitle}>
        <form
          action={async (fd) => {
            await action(fd);
            setOpen(false);
          }}
        >
          <Field label={t.name} required>
            <Input name="name" required defaultValue={customer.name} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t.type}>
              <Select name="type" defaultValue={customer.type}>
                <option value="Company">{t.typeCompany}</option>
                <option value="Individual">{t.typeIndividual}</option>
              </Select>
            </Field>
            <Field label={t.status}>
              <Select name="status" defaultValue={customer.status}>
                <option value="PROSPECT">{dict.statuses.PROSPECT}</option>
                <option value="ACTIVE">{dict.statuses.ACTIVE}</option>
                <option value="INACTIVE">{dict.statuses.INACTIVE}</option>
                <option value="ARCHIVED">{dict.statuses.ARCHIVED}</option>
              </Select>
            </Field>
          </div>
          <Field label={t.industry}>
            <Input name="industry" defaultValue={customer.industry || ""} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t.email}>
              <Input name="email" type="email" defaultValue={customer.email || ""} />
            </Field>
            <Field label={t.phone}>
              <Input name="phone" defaultValue={customer.phone || ""} />
            </Field>
          </div>
          <Field label={t.website}>
            <Input name="website" defaultValue={customer.website || ""} />
          </Field>
          <Field label={t.address}>
            <Input name="address" defaultValue={customer.address || ""} />
          </Field>
          <Field label={t.accountManager}>
            <Select name="accountManagerId" defaultValue={customer.accountManagerId || ""}>
              <option value="">{dict.common.unassigned}</option>
              {managers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </Select>
          </Field>
          <SubmitButton>{dict.common.saveChanges}</SubmitButton>
        </form>
      </Modal>
    </>
  );
}
