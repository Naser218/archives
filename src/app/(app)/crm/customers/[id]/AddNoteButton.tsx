"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Field, Textarea, SubmitButton } from "@/components/ui/Field";
import { addNote } from "../actions";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function AddNoteButton({ customerId, dict }: { customerId: string; dict: Dictionary }) {
  const [open, setOpen] = useState(false);
  const action = addNote.bind(null, customerId);
  const t = dict.customerDetail;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:bg-blue-50 px-3 py-1.5 rounded-lg transition"
      >
        <Plus className="w-3.5 h-3.5" /> {t.addNote}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={t.addNoteTitle}>
        <form
          action={async (fd) => {
            await action(fd);
            setOpen(false);
          }}
        >
          <Field label={t.note} required>
            <Textarea name="body" required placeholder={t.notePlaceholder} />
          </Field>
          <SubmitButton>{t.saveNote}</SubmitButton>
        </form>
      </Modal>
    </>
  );
}
