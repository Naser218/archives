import { cn } from "@/lib/utils";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

type Tone = "primary" | "success" | "warning" | "danger" | "info" | "neutral" | "secondary";

const TONE_CLASSES: Record<Tone, string> = {
  primary: "bg-blue-50 text-blue-700 ring-blue-600/20",
  success: "bg-green-50 text-green-700 ring-green-600/20",
  warning: "bg-amber-50 text-amber-700 ring-amber-600/20",
  danger: "bg-red-50 text-red-700 ring-red-600/20",
  info: "bg-cyan-50 text-cyan-700 ring-cyan-600/20",
  neutral: "bg-slate-100 text-slate-600 ring-slate-500/20",
  secondary: "bg-slate-800 text-slate-100 ring-slate-800/20",
};

export function Badge({
  children,
  tone = "neutral",
  className,
  dot,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset whitespace-nowrap",
        TONE_CLASSES[tone],
        className
      )}
    >
      {dot && <span className={cn("w-1.5 h-1.5 rounded-full", TONE_CLASSES[tone].split(" ")[1].replace("text-", "bg-"))} />}
      {children}
    </span>
  );
}

export const STATUS_TONE: Record<string, Tone> = {
  // Customer
  ACTIVE: "success",
  PROSPECT: "info",
  INACTIVE: "neutral",
  ARCHIVED: "neutral",
  // Lead
  LEAD: "neutral",
  QUALIFIED: "info",
  OPPORTUNITY: "primary",
  PROPOSAL: "warning",
  NEGOTIATION: "warning",
  WON: "success",
  LOST: "danger",
  // Document
  DRAFT: "neutral",
  PENDING_APPROVAL: "warning",
  APPROVED: "success",
  REJECTED: "danger",
  // Contract
  LEGAL_REVIEW: "info",
  MANAGEMENT_APPROVAL: "warning",
  SIGNATURE: "primary",
  RENEWAL_REMINDER: "warning",
  EXPIRED: "danger",
  // Correspondence
  NEW: "info",
  ASSIGNED: "primary",
  REVIEW: "warning",
  ACTION: "warning",
  CLOSED: "success",
  // Task
  TODO: "neutral",
  IN_PROGRESS: "primary",
  COMPLETED: "success",
  EVALUATION: "info",
  // Invoice
  PAID: "success",
  UNPAID: "warning",
  OVERDUE: "danger",
};

export function StatusBadge({ status, dict }: { status: string; dict?: Dictionary }) {
  const tone = STATUS_TONE[status] || "neutral";
  const label = dict?.statuses[status as keyof Dictionary["statuses"]] ?? status.replaceAll("_", " ");
  return <Badge tone={tone}>{label}</Badge>;
}
