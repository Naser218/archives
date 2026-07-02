"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select, SubmitButton } from "@/components/ui/Field";
import { createUser } from "./actions";
import type { RoleName } from "@prisma/client";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function NewUserButton({ departments, dict }: { departments: { id: string; name: string }[]; dict: Dictionary }) {
  const [open, setOpen] = useState(false);
  const t = dict.admin;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 rounded-lg transition"
      >
        <UserPlus className="w-4 h-4" /> {t.newUser}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={t.newUserTitle}>
        <form
          action={async (fd) => {
            await createUser(fd);
            setOpen(false);
          }}
        >
          <Field label={t.fullName} required>
            <Input name="name" required placeholder="Jane Doe" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t.email} required>
              <Input name="email" type="email" required placeholder="jane@nexuscrm.com" />
            </Field>
            <Field label={t.password} required>
              <Input name="password" type="password" required minLength={6} placeholder={t.minChars} />
            </Field>
          </div>
          <Field label={t.title_}>
            <Input name="title" placeholder="Account Executive" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t.role}>
              <Select name="role" defaultValue="SALES_EMPLOYEE">
                {(Object.keys(dict.roles) as RoleName[]).map((r) => (
                  <option key={r} value={r}>{dict.roles[r]}</option>
                ))}
              </Select>
            </Field>
            <Field label={t.department}>
              <Select name="departmentId" defaultValue="">
                <option value="">{dict.common.none}</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </Select>
            </Field>
          </div>
          <SubmitButton>{t.createUser}</SubmitButton>
        </form>
      </Modal>
    </>
  );
}
