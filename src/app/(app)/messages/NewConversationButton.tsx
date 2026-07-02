"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Field, Select, SubmitButton } from "@/components/ui/Field";
import { startConversation } from "./actions";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function NewConversationButton({
  users,
  dict,
}: {
  users: { id: string; name: string }[];
  dict: Dictionary;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 rounded-lg transition"
      >
        <Plus className="w-4 h-4" /> {dict.messages.newConversation}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={dict.messages.newConversationTitle}>
        <form
          action={async (fd) => {
            const userId = String(fd.get("userId") || "");
            if (!userId) return;
            const conversationId = await startConversation(userId);
            setOpen(false);
            router.push(`/messages?c=${conversationId}`);
          }}
        >
          <Field label={dict.messages.selectUser} required>
            <Select name="userId" required defaultValue="">
              <option value="" disabled>
                {dict.messages.selectUser}
              </option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name}
                </option>
              ))}
            </Select>
          </Field>
          <SubmitButton>{dict.messages.startConversation}</SubmitButton>
        </form>
      </Modal>
    </>
  );
}
