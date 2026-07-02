"use client";

import { useTransition } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import { advanceStatus } from "./actions";
import type { CorrespondenceStatus } from "@prisma/client";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

const FLOW: CorrespondenceStatus[] = ["NEW", "ASSIGNED", "REVIEW", "ACTION", "CLOSED", "ARCHIVED"];

export function StatusAdvancer({ id, status, dict }: { id: string; status: CorrespondenceStatus; dict: Dictionary }) {
  const [pending, startTransition] = useTransition();
  const idx = FLOW.indexOf(status);
  const next = idx >= 0 && idx < FLOW.length - 1 ? FLOW[idx + 1] : null;

  if (!next) return null;

  return (
    <button
      disabled={pending}
      onClick={(e) => {
        e.preventDefault();
        startTransition(() => advanceStatus(id, next));
      }}
      className="flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:bg-blue-50 px-2.5 py-1.5 rounded-lg transition disabled:opacity-60"
    >
      {pending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ArrowRight className="w-3.5 h-3.5 rtl:-scale-x-100" />}
      {dict.correspondence.moveTo} {dict.statuses[next]}
    </button>
  );
}
