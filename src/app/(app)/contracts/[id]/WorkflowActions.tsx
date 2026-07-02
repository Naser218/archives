"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, XCircle, Send, Archive, RefreshCcw, CalendarX } from "lucide-react";
import {
  sendForLegalReview,
  decideLegalReview,
  decideManagementApproval,
  markRenewalReminder,
  markExpired,
  archiveContract,
} from "../actions";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function SendForLegalReviewButton({ contractId, dict }: { contractId: string; dict: Dictionary }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => startTransition(() => sendForLegalReview(contractId))}
      className="flex items-center gap-1.5 text-xs font-medium bg-[#06B6D4] hover:bg-[#0891B2] text-white px-3 py-2 rounded-lg transition disabled:opacity-60"
    >
      <Send className="w-3.5 h-3.5" /> {dict.contractDetail.sendForLegalReview}
    </button>
  );
}

function DecisionForm({ dict, onDecide }: { dict: Dictionary; onDecide: (decision: "APPROVED" | "REJECTED", comment: string) => void }) {
  const [comment, setComment] = useState("");
  const [pending, startTransition] = useTransition();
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
          onClick={() => startTransition(() => onDecide("APPROVED", comment))}
          className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium bg-[#22C55E] hover:bg-[#16A34A] text-white px-3 py-2 rounded-lg transition disabled:opacity-60"
        >
          <CheckCircle2 className="w-3.5 h-3.5" /> {dict.common.approve}
        </button>
        <button
          disabled={pending}
          onClick={() => startTransition(() => onDecide("REJECTED", comment))}
          className="flex-1 flex items-center justify-center gap-1.5 text-xs font-medium bg-[#EF4444] hover:bg-[#DC2626] text-white px-3 py-2 rounded-lg transition disabled:opacity-60"
        >
          <XCircle className="w-3.5 h-3.5" /> {dict.common.reject}
        </button>
      </div>
    </div>
  );
}

export function LegalReviewDecision({ contractId, approvalId, dict }: { contractId: string; approvalId: string; dict: Dictionary }) {
  return <DecisionForm dict={dict} onDecide={(d, c) => decideLegalReview(contractId, approvalId, d, c)} />;
}

export function ManagementApprovalDecision({ contractId, approvalId, dict }: { contractId: string; approvalId: string; dict: Dictionary }) {
  return <DecisionForm dict={dict} onDecide={(d, c) => decideManagementApproval(contractId, approvalId, d, c)} />;
}

export function RenewalReminderButton({ contractId, dict }: { contractId: string; dict: Dictionary }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => startTransition(() => markRenewalReminder(contractId))}
      className="flex items-center gap-1.5 text-xs font-medium bg-[#F59E0B] hover:bg-[#D97706] text-white px-3 py-2 rounded-lg transition disabled:opacity-60"
    >
      <RefreshCcw className="w-3.5 h-3.5" /> {dict.contractDetail.triggerRenewal}
    </button>
  );
}

export function MarkExpiredButton({ contractId, dict }: { contractId: string; dict: Dictionary }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => startTransition(() => markExpired(contractId))}
      className="flex items-center gap-1.5 text-xs font-medium border border-[var(--border-default)] hover:bg-[var(--bg-subtle)] px-3 py-2 rounded-lg transition text-[var(--text-primary)] disabled:opacity-60"
    >
      <CalendarX className="w-3.5 h-3.5" /> {dict.contractDetail.markExpired}
    </button>
  );
}

export function ArchiveContractButton({ contractId, dict }: { contractId: string; dict: Dictionary }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => startTransition(() => archiveContract(contractId))}
      className="flex items-center gap-1.5 text-xs font-medium border border-[var(--border-default)] hover:bg-[var(--bg-subtle)] px-3 py-2 rounded-lg transition text-[var(--text-primary)] disabled:opacity-60"
    >
      <Archive className="w-3.5 h-3.5" /> {dict.contractDetail.archive}
    </button>
  );
}
