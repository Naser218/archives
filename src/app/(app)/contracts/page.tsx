import Link from "next/link";
import { FileSignature, AlertTriangle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { NewContractButton } from "./NewContractButton";
import { formatCurrency, formatDate } from "@/lib/utils";

const STATUS_FILTERS = ["", "DRAFT", "LEGAL_REVIEW", "MANAGEMENT_APPROVAL", "SIGNATURE", "ACTIVE", "RENEWAL_REMINDER", "EXPIRED", "ARCHIVED"];

export default async function ContractsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const [params, { dict }] = await Promise.all([searchParams, getDictionary()]);
  const status = params.status || "";
  const t = dict.contracts;

  const [contracts, customers] = await Promise.all([
    prisma.contract.findMany({
      where: status ? { status: status as never } : {},
      include: { customer: true, owner: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.customer.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  const now = new Date();
  const soon = new Date(now.getTime() + 30 * 86400000);

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">{t.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">{contracts.length} {t.subtitleCount}</p>
        </div>
        <NewContractButton customers={customers} dict={dict} />
      </div>

      <Card className="p-4">
        <div className="flex gap-2 flex-wrap">
          {STATUS_FILTERS.map((s) => (
            <Link
              key={s}
              href={`/contracts${s ? `?status=${s}` : ""}`}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                status === s ? "bg-[#2563EB] text-white border-[#2563EB]" : "border-[var(--border-default)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              }`}
            >
              {s ? dict.statuses[s as keyof typeof dict.statuses] : dict.common.allStatuses}
            </Link>
          ))}
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border-default)] text-start text-xs text-[var(--text-secondary)] uppercase tracking-wide">
                <th className="px-5 py-3 font-medium text-start">{t.colContract}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colCustomer}</th>
                <th className="px-5 py-3 font-medium text-end">{t.colValue}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colStart}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colEnd}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colStatus}</th>
              </tr>
            </thead>
            <tbody>
              {contracts.map((c) => {
                const expiringSoon = c.endDate && new Date(c.endDate) <= soon && new Date(c.endDate) >= now && c.status === "ACTIVE";
                return (
                  <tr key={c.id} className="border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--bg-subtle)] transition">
                    <td className="px-5 py-3.5">
                      <Link href={`/contracts/${c.id}`} className="flex items-center gap-3 group">
                        <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                          <FileSignature className="w-4 h-4 text-[#2563EB]" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-[var(--text-primary)] group-hover:text-[#2563EB] transition truncate">{c.title}</p>
                          <p className="text-xs text-[var(--text-muted)]">{c.number}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-5 py-3.5">
                      <Link href={`/crm/customers/${c.customerId}`} className="text-[var(--text-primary)] hover:text-[#2563EB]">{c.customer.name}</Link>
                    </td>
                    <td className="px-5 py-3.5 text-end font-semibold text-[var(--text-primary)] tabular-nums">{formatCurrency(c.value, c.currency)}</td>
                    <td className="px-5 py-3.5 text-[var(--text-secondary)]">{formatDate(c.startDate)}</td>
                    <td className="px-5 py-3.5 text-[var(--text-secondary)]">
                      <span className="flex items-center gap-1">
                        {expiringSoon && <AlertTriangle className="w-3.5 h-3.5 text-[#F59E0B]" />}
                        {formatDate(c.endDate)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5"><StatusBadge status={c.status} dict={dict} /></td>
                  </tr>
                );
              })}
              {contracts.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-[var(--text-muted)]">{t.noneFound}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
