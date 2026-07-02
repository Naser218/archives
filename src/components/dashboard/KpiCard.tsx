import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function KpiCard({
  label,
  value,
  icon: Icon,
  color,
  href,
  sub,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  href?: string;
  sub?: string;
}) {
  const content = (
    <div className="card kpi-glow p-5 flex items-start justify-between hover:-translate-y-0.5 transition-transform">
      <div>
        <p className="text-xs font-medium text-[var(--text-secondary)] mb-1.5">{label}</p>
        <p className="text-2xl font-bold text-[var(--text-primary)] tabular-nums">{value}</p>
        {sub && <p className="text-xs text-[var(--text-muted)] mt-1.5">{sub}</p>}
      </div>
      <div
        className={cn("w-11 h-11 rounded-xl flex items-center justify-center shrink-0")}
        style={{ backgroundColor: `${color}1A` }}
      >
        <Icon className="w-5 h-5" style={{ color }} />
      </div>
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }
  return content;
}
