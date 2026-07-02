import Link from "next/link";
import { Mail, ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { NewCorrespondenceButton } from "./NewCorrespondenceButton";
import { StatusAdvancer } from "./StatusAdvancer";
import { formatDate } from "@/lib/utils";

const STATUS_FILTERS = ["", "NEW", "ASSIGNED", "REVIEW", "ACTION", "CLOSED", "ARCHIVED"];

export default async function CorrespondencePage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; direction?: string }>;
}) {
  const [params, { dict }] = await Promise.all([searchParams, getDictionary()]);
  const status = params.status || "";
  const direction = params.direction || "";
  const t = dict.correspondence;

  const [items, departments, users, customers] = await Promise.all([
    prisma.correspondence.findMany({
      where: {
        AND: [status ? { status: status as never } : {}, direction ? { direction: direction as never } : {}],
      },
      include: { department: true, assignedTo: true, customer: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.department.findMany({ orderBy: { name: "asc" } }),
    prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.customer.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">{t.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">{items.length} {t.subtitleCount}</p>
        </div>
        <NewCorrespondenceButton departments={departments} users={users} customers={customers} dict={dict} />
      </div>

      <Card className="p-4 space-y-3">
        <div className="flex gap-2 flex-wrap">
          {["", "INCOMING", "OUTGOING"].map((d) => (
            <Link
              key={d}
              href={`/correspondence?${new URLSearchParams({ ...(status ? { status } : {}), ...(d ? { direction: d } : {}) }).toString()}`}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                direction === d ? "bg-[#0F172A] text-white border-[#0F172A]" : "border-[var(--border-default)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              }`}
            >
              {d ? dict.statuses[d as keyof typeof dict.statuses] : dict.common.all}
            </Link>
          ))}
        </div>
        <div className="flex gap-2 flex-wrap">
          {STATUS_FILTERS.map((s) => (
            <Link
              key={s}
              href={`/correspondence?${new URLSearchParams({ ...(s ? { status: s } : {}), ...(direction ? { direction } : {}) }).toString()}`}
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
        <div className="divide-y divide-[var(--border-subtle)]">
          {items.map((c) => (
            <div key={c.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-[var(--bg-subtle)] transition gap-4">
              <Link href={`/correspondence/${c.id}`} className="flex items-center gap-3 min-w-0 flex-1">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${c.direction === "INCOMING" ? "bg-cyan-50" : "bg-blue-50"}`}>
                  {c.direction === "INCOMING" ? <ArrowDownLeft className="w-4 h-4 text-[#06B6D4] rtl:-scale-x-100" /> : <ArrowUpRight className="w-4 h-4 text-[#2563EB] rtl:-scale-x-100" />}
                </div>
                <div className="min-w-0">
                  <p className="font-medium text-[var(--text-primary)] truncate">{c.subject}</p>
                  <p className="text-xs text-[var(--text-muted)]">{c.number} · {c.fromParty} → {c.toParty} · {formatDate(c.createdAt)}</p>
                </div>
              </Link>
              <div className="flex items-center gap-3 shrink-0">
                <span className="hidden md:block text-xs text-[var(--text-secondary)]">{c.department?.name}</span>
                <StatusBadge status={c.status} dict={dict} />
                <StatusAdvancer id={c.id} status={c.status} dict={dict} />
              </div>
            </div>
          ))}
          {items.length === 0 && (
            <div className="px-5 py-10 text-center text-[var(--text-muted)] flex flex-col items-center gap-2">
              <Mail className="w-8 h-8 text-[var(--text-faint)]" />
              {t.noneFound}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
