"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, SubmitButton } from "@/components/ui/Field";
import { createDepartment } from "./actions";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function NewDepartmentButton({ dict }: { dict: Dictionary }) {
  const [open, setOpen] = useState(false);
  const t = dict.admin;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:bg-blue-50 px-3 py-1.5 rounded-lg transition"
      >
        <Plus className="w-3.5 h-3.5" /> {t.addDepartment}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={t.addDepartmentTitle}>
        <form
          action={async (fd) => {
            await createDepartment(fd);
            setOpen(false);
          }}
        >
          <Field label={t.departmentName} required>
            <Input name="name" required placeholder="Finance" />
          </Field>
          <SubmitButton>{t.addDepartment}</SubmitButton>
        </form>
      </Modal>
    </>
  );
}
