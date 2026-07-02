"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { Send } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { cn, formatDateTime } from "@/lib/utils";
import { sendMessage, markConversationRead } from "./actions";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

type Message = {
  id: string;
  body: string;
  createdAt: string;
  sender: { id: string; name: string; avatarColor: string };
};

export function MessageThread({
  conversationId,
  initialMessages,
  currentUserId,
  dict,
}: {
  conversationId: string;
  initialMessages: Message[];
  currentUserId: string;
  dict: Dictionary;
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [body, setBody] = useState("");
  const [pending, startTransition] = useTransition();
  const bottomRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    markConversationRead(conversationId);
  }, [conversationId]);

  useEffect(() => {
    const interval = setInterval(async () => {
      const res = await fetch(`/api/messages/${conversationId}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages);
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [conversationId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    const fd = new FormData();
    fd.set("body", body.trim());
    const optimistic: Message = {
      id: `temp-${Date.now()}`,
      body: body.trim(),
      createdAt: new Date().toISOString(),
      sender: { id: currentUserId, name: "", avatarColor: "" },
    };
    setMessages((prev) => [...prev, optimistic]);
    setBody("");
    startTransition(() => {
      sendMessage(conversationId, fd);
    });
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto scrollbar-thin p-5 space-y-4">
        {messages.length === 0 && (
          <p className="text-sm text-[var(--text-muted)] text-center py-10">{dict.messages.noMessagesYet}</p>
        )}
        {messages.map((m) => {
          const isMine = m.sender.id === currentUserId;
          return (
            <div key={m.id} className={cn("flex items-end gap-2", isMine && "flex-row-reverse")}>
              {!isMine && <Avatar name={m.sender.name} color={m.sender.avatarColor} size="xs" />}
              <div className={cn("max-w-[70%] rounded-2xl px-3.5 py-2.5", isMine ? "bg-[#2563EB] text-white rounded-ee-sm" : "bg-[var(--bg-subtle)] text-[var(--text-primary)] rounded-ss-sm")}>
                <p className="text-sm whitespace-pre-wrap break-words">{m.body}</p>
                <p className={cn("text-[10px] mt-1", isMine ? "text-blue-100" : "text-[var(--text-muted)]")}>{formatDateTime(m.createdAt)}</p>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <form ref={formRef} onSubmit={handleSubmit} className="flex items-center gap-2 p-4 border-t border-[var(--border-default)]">
        <input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={dict.messages.typeMessage}
          className="flex-1 px-3.5 py-2.5 rounded-full border border-[var(--border-default)] bg-[var(--bg-input)] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB] transition"
        />
        <button
          type="submit"
          disabled={pending || !body.trim()}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white disabled:opacity-50 transition shrink-0"
        >
          <Send className="w-4 h-4 rtl:-scale-x-100" />
        </button>
      </form>
    </div>
  );
}
