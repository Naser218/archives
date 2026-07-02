import Link from "next/link";
import { Building2, Mail, Phone } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { NewCustomerButton } from "./NewCustomerButton";
import { RoleName } from "@prisma/client";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  const [params, { dict }] = await Promise.all([searchParams, getDictionary()]);
  const q = params.q?.trim() || "";
  const status = params.status || "";
  const t = dict.customers;

  const [customers, managers] = await Promise.all([
    prisma.customer.findMany({
      where: {
        AND: [
          q
            ? {
                OR: [
                  { name: { contains: q } },
                  { code: { contains: q } },
                  { industry: { contains: q } },
                ],
              }
            : {},
          status ? { status: status as never } : {},
        ],
      },
      include: {
        accountManager: true,
        _count: { select: { contracts: true, documents: true, leads: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.user.findMany({
      where: { role: { in: [RoleName.SALES_MANAGER, RoleName.SALES_EMPLOYEE, RoleName.GENERAL_MANAGER] } },
      orderBy: { name: "asc" },
    }),
  ]);

  const statusFilters = ["", "ACTIVE", "PROSPECT", "INACTIVE", "ARCHIVED"];

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">{t.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">{customers.length} {t.subtitleCount}</p>
        </div>
        <NewCustomerButton managers={managers} dict={dict} />
      </div>

      <Card className="p-4">
        <form className="flex flex-col sm:flex-row gap-3">
          <input
            name="q"
            defaultValue={q}
            placeholder={t.searchPlaceholder}
            className="flex-1 px-3 py-2 rounded-lg border border-[var(--border-default)] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
          />
          <div className="flex gap-2 flex-wrap">
            {statusFilters.map((s) => (
              <Link
                key={s}
                href={`/crm/customers?${new URLSearchParams({ ...(q ? { q } : {}), ...(s ? { status: s } : {}) }).toString()}`}
                className={`px-3 py-2 rounded-lg text-xs font-medium border transition ${
                  status === s ? "bg-[#2563EB] text-white border-[#2563EB]" : "border-[var(--border-default)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                }`}
              >
                {s ? dict.statuses[s as keyof typeof dict.statuses] : dict.common.all}
              </Link>
            ))}
          </div>
        </form>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border-default)] text-start text-xs text-[var(--text-secondary)] uppercase tracking-wide">
                <th className="px-5 py-3 font-medium text-start">{t.colCustomer}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colIndustry}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colAccountManager}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colContact}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colStatus}</th>
                <th className="px-5 py-3 font-medium text-center">{t.colContracts}</th>
                <th className="px-5 py-3 font-medium text-center">{t.colDocuments}</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} className="border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--bg-subtle)] transition">
                  <td className="px-5 py-3.5">
                    <Link href={`/crm/customers/${c.id}`} className="flex items-center gap-3 group">
                      <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4 text-[#2563EB]" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-[var(--text-primary)] group-hover:text-[#2563EB] transition truncate">{c.name}</p>
                        <p className="text-xs text-[var(--text-muted)]">{c.code}</p>
                      </div>
                    </Link>
                  </td>
                  <td className="px-5 py-3.5 text-[var(--text-primary)]">{c.industry || "—"}</td>
                  <td className="px-5 py-3.5">
                    {c.accountManager ? (
                      <div className="flex items-center gap-2">
                        <Avatar name={c.accountManager.name} color={c.accountManager.avatarColor} size="xs" />
                        <span className="text-[var(--text-primary)]">{c.accountManager.name}</span>
                      </div>
                    ) : (
                      <span className="text-[var(--text-muted)]">{dict.common.unassigned}</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="text-xs text-[var(--text-secondary)] space-y-0.5">
                      {c.email && (
                        <div className="flex items-center gap-1.5">
                          <Mail className="w-3 h-3" /> {c.email}
                        </div>
                      )}
                      {c.phone && (
                        <div className="flex items-center gap-1.5">
                          <Phone className="w-3 h-3" /> {c.phone}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={c.status} dict={dict} />
                  </td>
                  <td className="px-5 py-3.5 text-center text-[var(--text-primary)] tabular-nums">{c._count.contracts}</td>
                  <td className="px-5 py-3.5 text-center text-[var(--text-primary)] tabular-nums">{c._count.documents}</td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-[var(--text-muted)]">
                    {t.noneFound}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
