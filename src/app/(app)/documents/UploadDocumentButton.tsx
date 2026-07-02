"use client";

import { useState, useTransition } from "react";
import { Upload, Loader2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Field, Input, Select, SubmitButton } from "@/components/ui/Field";
import { uploadDocument } from "./actions";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

const CATEGORIES = ["Contract", "Invoice", "ID Verification", "Proposal", "Compliance", "Correspondence", "General"];

export function UploadDocumentButton({
  departments,
  customers,
  dict,
}: {
  departments: { id: string; name: string }[];
  customers: { id: string; name: string }[];
  dict: Dictionary;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const t = dict.documents;

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 rounded-lg transition"
      >
        <Upload className="w-4 h-4" /> {t.uploadDocument}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={t.uploadDocumentTitle}>
        <form
          action={(fd) => {
            startTransition(async () => {
              await uploadDocument(fd);
            });
          }}
        >
          <Field label={t.file} required>
            <input
              name="file"
              type="file"
              required
              className="w-full text-sm border border-[var(--border-default)] rounded-lg px-3 py-2 file:me-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:bg-[#2563EB] file:text-white file:text-xs file:font-medium"
            />
            <p className="text-[11px] text-[var(--text-muted)] mt-1">{t.ocrHint}</p>
          </Field>
          <Field label={t.formTitle} required>
            <Input name="title" required placeholder={t.formTitlePlaceholder} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label={t.category}>
              <Select name="category" defaultValue="General">
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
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
          <Field label={t.relatedCustomer}>
            <Select name="customerId" defaultValue="">
              <option value="">{dict.common.none}</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </Field>
          <Field label={t.tags}>
            <Input name="tags" placeholder={t.tagsPlaceholder} />
          </Field>
          <SubmitButton className="flex items-center justify-center gap-2">
            {pending && <Loader2 className="w-4 h-4 animate-spin" />}
            {pending ? t.uploading : t.uploadDocument}
          </SubmitButton>
        </form>
      </Modal>
    </>
  );
}
