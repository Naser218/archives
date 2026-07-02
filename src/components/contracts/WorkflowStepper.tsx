import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

const STEP_KEYS = ["DRAFT", "LEGAL_REVIEW", "MANAGEMENT_APPROVAL", "SIGNATURE", "ACTIVE"] as const;

export function WorkflowStepper({ status, dict }: { status: string; dict: Dictionary }) {
  if (status === "ARCHIVED" || status === "EXPIRED" || status === "RENEWAL_REMINDER") {
    return (
      <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
        {dict.contractDetail.lifecycleComplete}
        <span className="font-medium text-[var(--text-primary)]">{dict.statuses[status as keyof typeof dict.statuses]}</span>
      </div>
    );
  }

  const currentIndex = STEP_KEYS.findIndex((s) => s === status);

  return (
    <div className="flex items-center w-full overflow-x-auto scrollbar-thin">
      {STEP_KEYS.map((step, i) => {
        const done = i < currentIndex;
        const active = i === currentIndex;
        return (
          <div key={step} className="flex items-center shrink-0">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition",
                  done && "bg-[#22C55E] text-white",
                  active && "bg-[#2563EB] text-white ring-4 ring-[#2563EB]/20",
                  !done && !active && "bg-[var(--bg-subtle)] text-[var(--text-muted)]"
                )}
              >
                {done ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              <span className={cn("text-[11px] font-medium whitespace-nowrap", active ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]")}>
                {dict.statuses[step]}
              </span>
            </div>
            {i < STEP_KEYS.length - 1 && (
              <div className={cn("h-0.5 w-10 sm:w-16 mx-1 -mt-5", done ? "bg-[#22C55E]" : "bg-[var(--border-default)]")} />
            )}
          </div>
        );
      })}
    </div>
  );
}
