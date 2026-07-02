"use client";

import { useTransition } from "react";
import toast from "react-hot-toast";
import { Field, Input, SubmitButton } from "@/components/ui/Field";
import { updateProfile } from "./actions";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function ProfileForm({ name, title, phone, dict }: { name: string; title: string | null; phone: string | null; dict: Dictionary }) {
  const [pending, startTransition] = useTransition();
  const t = dict.settings;

  return (
    <form
      action={(fd) => {
        startTransition(async () => {
          try {
            await updateProfile(fd);
            toast.success(t.profileUpdated);
          } catch (e) {
            toast.error(e instanceof Error ? e.message : t.profileUpdateFailed);
          }
        });
      }}
    >
      <Field label={dict.admin.fullName} required>
        <Input name="name" required defaultValue={name} />
      </Field>
      <Field label={t.jobTitle}>
        <Input name="title" defaultValue={title || ""} />
      </Field>
      <Field label={t.phone}>
        <Input name="phone" defaultValue={phone || ""} />
      </Field>
      <SubmitButton className="w-auto px-5">{pending ? "..." : dict.common.saveChanges}</SubmitButton>
    </form>
  );
}
