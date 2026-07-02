"use client";

import { useState, useTransition } from "react";
import { Upload, Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, SubmitButton } from "@/components/ui/Field";
import { uploadNewVersion } from "../actions";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function UploadVersionButton({ documentId, dict }: { documentId: string; dict: Dictionary }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const action = uploadNewVersion.bind(null, documentId);
  const t = dict.documentDetail;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-xs font-medium border border-[var(--border-default)] hover:bg-[var(--bg-subtle)] px-3 py-1.5 rounded-lg transition text-[var(--text-primary)]"
      >
        <Upload className="w-3.5 h-3.5" /> {t.newVersion}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={t.newVersionTitle}>
        <form
          action={(fd) => {
            startTransition(async () => {
              await action(fd);
              setOpen(false);
            });
          }}
        >
          <Field label={dict.documents.file} required>
            <input name="file" type="file" required className="w-full text-sm border border-[var(--border-default)] rounded-lg px-3 py-2 file:me-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:bg-[#2563EB] file:text-white file:text-xs" />
          </Field>
          <Field label={t.versionNote}>
            <Input name="note" placeholder={t.versionNotePlaceholder} />
          </Field>
          <SubmitButton className="flex items-center justify-center gap-2">
            {pending && <Loader2 className="w-4 h-4 animate-spin" />}
            {pending ? dict.documents.uploading : t.newVersion}
          </SubmitButton>
        </form>
      </Modal>
    </>
  );
}
