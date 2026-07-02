import { formatCurrency } from "@/lib/utils";

export function PipelineFunnel({
  data,
}: {
  data: { stage: string; count: number; value: number }[];
}) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="space-y-3">
      {data.map((d) => {
        const pct = Math.max((d.value / max) * 100, 4);
        return (
          <div key={d.stage} className="group">
            <div className="flex items-center justify-between mb-1 text-xs">
              <span className="font-medium text-[var(--text-primary)]">{d.stage}</span>
              <span className="text-[var(--text-secondary)] tabular-nums">
                {d.count} deals · {formatCurrency(d.value)}
              </span>
            </div>
            <div className="h-3 rounded-full bg-[var(--bg-subtle)] relative overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2563EB] transition-all group-hover:bg-[#1D4ED8]"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
