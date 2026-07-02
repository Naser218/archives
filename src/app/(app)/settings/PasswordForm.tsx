"use client";

import { useRef, useTransition } from "react";
import toast from "react-hot-toast";
import { Field, Input, SubmitButton } from "@/components/ui/Field";
import { changePassword } from "./actions";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function PasswordForm({ dict }: { dict: Dictionary }) {
  const [pending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const t = dict.settings;

  return (
    <form
      ref={formRef}
      action={(fd) => {
        startTransition(async () => {
          try {
            await changePassword(fd);
            toast.success(t.passwordUpdated);
            formRef.current?.reset();
          } catch (e) {
            toast.error(e instanceof Error ? e.message : t.passwordUpdateFailed);
          }
        });
      }}
    >
      <Field label={t.currentPassword} required>
        <Input name="currentPassword" type="password" required />
      </Field>
      <Field label={t.newPassword} required>
        <Input name="newPassword" type="password" required minLength={6} />
      </Field>
      <SubmitButton className="w-auto px-5">{pending ? t.updating : t.updatePassword}</SubmitButton>
    </form>
  );
}
