"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, XCircle, Send, Archive } from "lucide-react";
import { submitForApproval, decideApproval, archiveDocument } from "../actions";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function SubmitApprovalButton({ documentId, dict }: { documentId: string; dict: Dictionary }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => startTransition(() => submitForApproval(documentId))}
      className="flex items-center gap-1.5 text-xs font-medium bg-[#F59E0B] hover:bg-[#D97706] text-white px-3 py-1.5 rounded-lg transition disabled:opacity-60"
    >
      <Send className="w-3.5 h-3.5" /> {dict.documentDetail.submitForApproval}
    </button>
  );
}

export function ApprovalDecisionButtons({ documentId, approvalId, dict }: { documentId: string; approvalId: string; dict: Dictionary }) {
  const [pending, startTransition] = useTransition();
  const [comment, setComment] = useState("");

  return (
    <div className="space-y-2">
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder={dict.common.optionalComment}
        className="w-full text-sm border border-[var(--border-default)] rounded-lg px-3 py-2 min-h-[60px]"
      />
      <div className="flex gap-2">
        <button
          disabled={pending}
          onClick={() => startTransition(() => decideApproval(documentId, approvalId, "APPROVED", comment))}
          className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium bg-[#22C55E] hover:bg-[#16A34A] text-white px-3 py-2 rounded-lg transition disabled:opacity-60"
        >
          <CheckCircle2 className="w-3.5 h-3.5" /> {dict.common.approve}
        </button>
        <button
          disabled={pending}
          onClick={() => startTransition(() => decideApproval(documentId, approvalId, "REJECTED", comment))}
          className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium bg-[#EF4444] hover:bg-[#DC2626] text-white px-3 py-2 rounded-lg transition disabled:opacity-60"
        >
          <XCircle className="w-3.5 h-3.5" /> {dict.common.reject}
        </button>
      </div>
    </div>
  );
}

export function ArchiveButton({ documentId, dict }: { documentId: string; dict: Dictionary }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => startTransition(() => archiveDocument(documentId))}
      className="flex items-center gap-1.5 text-xs font-medium border border-[var(--border-default)] hover:bg-[var(--bg-subtle)] px-3 py-1.5 rounded-lg transition text-[var(--text-primary)]"
    >
      <Archive className="w-3.5 h-3.5" /> {dict.documentDetail.archive}
    </button>
  );
}
