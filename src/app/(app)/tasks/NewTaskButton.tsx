"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select, Textarea, SubmitButton } from "@/components/ui/Field";
import { createTask } from "./actions";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function NewTaskButton({
  users,
  customers,
  dict,
}: {
  users: { id: string; name: string }[];
  customers: { id: string; name: string }[];
  dict: Dictionary;
}) {
  const [open, setOpen] = useState(false);
  const t = dict.tasks;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 rounded-lg transition"
      >
        <Plus className="w-4 h-4" /> {t.newTask}
      </button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={t.newTaskTitle}
      >
        <form
          action={async (fd) => {
            await createTask(fd);
            setOpen(false);
          }}
        >
          <Field label={t.formTitle} required>
            <Input name="title" required placeholder={t.formTitlePlaceholder} />
          </Field>
          <Field label={t.description}>
            <Textarea name="description" placeholder={t.descriptionPlaceholder} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t.assignTo}>
              <Select name="assignedToId" defaultValue="">
                <option value="">{dict.common.unassigned}</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </Select>
            </Field>
            <Field label={t.priority}>
              <Select name="priority" defaultValue="MEDIUM">
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </Select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t.relatedCustomer}>
              <Select name="customerId" defaultValue="">
                <option value="">{dict.common.none}</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </Select>
            </Field>
            <Field label={t.dueDate}>
              <Input name="dueDate" type="date" />
            </Field>
          </div>
          <SubmitButton>{t.createTask}</SubmitButton>
        </form>
      </Modal>
    </>
  );
}
