"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select, Textarea, SubmitButton } from "@/components/ui/Field";
import { createMeeting } from "./actions";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function NewMeetingButton({ customers, dict }: { customers: { id: string; name: string }[]; dict: Dictionary }) {
  const [open, setOpen] = useState(false);
  const t = dict.calendar;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 rounded-lg transition"
      >
        <Plus className="w-4 h-4" /> {t.newMeeting}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={t.newMeetingTitle}>
        <form
          action={async (fd) => {
            await createMeeting(fd);
            setOpen(false);
          }}
        >
          <Field label={t.formTitle} required>
            <Input name="title" required placeholder={t.formTitlePlaceholder} />
          </Field>
          <Field label={t.relatedCustomer}>
            <Select name="customerId" defaultValue="">
              <option value="">{dict.common.none}</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </Field>
          <div className="grid grid-cols-3 gap-4">
            <Field label={t.date} required>
              <Input name="date" type="date" required />
            </Field>
            <Field label={t.start}>
              <Input name="startTime" type="time" defaultValue="09:00" />
            </Field>
            <Field label={t.end}>
              <Input name="endTime" type="time" defaultValue="10:00" />
            </Field>
          </div>
          <Field label={t.location}>
            <Input name="location" placeholder={t.locationPlaceholder} />
          </Field>
          <Field label={t.notes}>
            <Textarea name="notes" placeholder={t.notesPlaceholder} />
          </Field>
          <SubmitButton>{t.scheduleMeeting}</SubmitButton>
        </form>
      </Modal>
    </>
  );
}
