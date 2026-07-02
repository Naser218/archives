import Link from "next/link";
import { Target, TrendingUp, Trophy, Percent } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { Card } from "@/components/ui/Card";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { StatusBadge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function SalesPage() {
  const [leads, { dict }] = await Promise.all([
    prisma.lead.findMany({
      include: { customer: true, owner: true },
      orderBy: { value: "desc" },
    }),
    getDictionary(),
  ]);
  const t = dict.sales;

  const won = leads.filter((l) => l.stage === "WON");
  const lost = leads.filter((l) => l.stage === "LOST");
  const openDeals = leads.filter((l) => !["WON", "LOST"].includes(l.stage));
  const closedCount = won.length + lost.length;
  const winRate = closedCount > 0 ? Math.round((won.length / closedCount) * 100) : 0;
  const wonValue = won.reduce((s, l) => s + l.value, 0);
  const pipelineValue = openDeals.reduce((s, l) => s + l.value, 0);
  const avgDealSize = leads.length > 0 ? leads.reduce((s, l) => s + l.value, 0) / leads.length : 0;

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{t.title}</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-0.5">{t.subtitle}</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label={t.openPipeline} value={formatCurrency(pipelineValue)} icon={Target} color="#2563EB" sub={`${openDeals.length} ${t.openDeals}`} />
        <KpiCard label={t.wonRevenue} value={formatCurrency(wonValue)} icon={Trophy} color="#22C55E" sub={`${won.length} ${t.dealsWon}`} />
        <KpiCard label={t.winRate} value={`${winRate}%`} icon={Percent} color="#06B6D4" sub={`${closedCount} ${t.closedDeals}`} />
        <KpiCard label={t.avgDealSize} value={formatCurrency(avgDealSize)} icon={TrendingUp} color="#F59E0B" />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border-default)] text-start text-xs text-[var(--text-secondary)] uppercase tracking-wide">
                <th className="px-5 py-3 font-medium text-start">{t.colOpportunity}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colCustomer}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colOwner}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colStage}</th>
                <th className="px-5 py-3 font-medium text-end">{t.colValue}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colExpectedClose}</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id} className="border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--bg-subtle)] transition">
                  <td className="px-5 py-3.5 font-medium text-[var(--text-primary)]">{l.title}</td>
                  <td className="px-5 py-3.5">
                    {l.customer ? (
                      <Link href={`/crm/customers/${l.customer.id}`} className="text-[#2563EB] hover:underline">
                        {l.customer.name}
                      </Link>
                    ) : (
                      <span className="text-[var(--text-muted)]">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    {l.owner ? (
                      <div className="flex items-center gap-2">
                        <Avatar name={l.owner.name} color={l.owner.avatarColor} size="xs" />
                        <span className="text-[var(--text-primary)]">{l.owner.name}</span>
                      </div>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-5 py-3.5"><StatusBadge status={l.stage} dict={dict} /></td>
                  <td className="px-5 py-3.5 text-end font-semibold text-[var(--text-primary)] tabular-nums">{formatCurrency(l.value, l.currency)}</td>
                  <td className="px-5 py-3.5 text-[var(--text-secondary)]">{formatDate(l.expectedCloseDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
