export function HorizontalBarList({
  data,
  valueFormatter,
}: {
  data: { label: string; value: number }[];
  valueFormatter?: (v: number) => string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="space-y-3">
      {data.map((d) => (
        <div key={d.label}>
          <div className="flex items-center justify-between mb-1 text-xs">
            <span className="font-medium text-[var(--text-primary)]">{d.label}</span>
            <span className="text-[var(--text-secondary)] tabular-nums">{valueFormatter ? valueFormatter(d.value) : d.value}</span>
          </div>
          <div className="h-2.5 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
            <div className="h-full rounded-full bg-[#2563EB]" style={{ width: `${Math.max((d.value / max) * 100, 3)}%` }} />
          </div>
        </div>
      ))}
      {data.length === 0 && <p className="text-sm text-[var(--text-muted)] text-center py-4">—</p>}
    </div>
  );
}
