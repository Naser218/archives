import Link from "next/link";
import { FileText, Tag } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { UploadDocumentButton } from "./UploadDocumentButton";
import { formatDate } from "@/lib/utils";

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; category?: string }>;
}) {
  const [params, { dict }] = await Promise.all([searchParams, getDictionary()]);
  const q = params.q?.trim() || "";
  const status = params.status || "";
  const category = params.category || "";
  const t = dict.documents;

  const [documents, departments, customers, categories] = await Promise.all([
    prisma.document.findMany({
      where: {
        AND: [
          q ? { OR: [{ title: { contains: q } }, { number: { contains: q } }, { tags: { contains: q } }] } : {},
          status ? { status: status as never } : {},
          category ? { category } : {},
        ],
      },
      include: { customer: true, owner: true, department: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.department.findMany({ orderBy: { name: "asc" } }),
    prisma.customer.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.document.findMany({ distinct: ["category"], select: { category: true } }),
  ]);

  const statusFilters = ["", "DRAFT", "PENDING_APPROVAL", "APPROVED", "REJECTED", "ARCHIVED"];

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">{t.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">{documents.length} {t.subtitleCount}</p>
        </div>
        <UploadDocumentButton departments={departments} customers={customers} dict={dict} />
      </div>

      <Card className="p-4 space-y-3">
        <form className="flex flex-col sm:flex-row gap-3">
          <input
            name="q"
            defaultValue={q}
            placeholder={t.searchPlaceholder}
            className="flex-1 px-3 py-2 rounded-lg border border-[var(--border-default)] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
          />
        </form>
        <div className="flex gap-2 flex-wrap">
          {statusFilters.map((s) => (
            <Link
              key={s}
              href={`/documents?${new URLSearchParams({ ...(q ? { q } : {}), ...(s ? { status: s } : {}), ...(category ? { category } : {}) }).toString()}`}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${
                status === s ? "bg-[#2563EB] text-white border-[#2563EB]" : "border-[var(--border-default)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              }`}
            >
              {s ? dict.statuses[s as keyof typeof dict.statuses] : dict.common.allStatuses}
            </Link>
          ))}
        </div>
        <div className="flex gap-2 flex-wrap">
          {categories.map((c) => (
            <Link
              key={c.category}
              href={`/documents?${new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { status } : {}), category: category === c.category ? "" : c.category }).toString()}`}
              className={`px-3 py-1 rounded-full text-[11px] font-medium border transition flex items-center gap-1 ${
                category === c.category ? "bg-[#0F172A] text-white border-[#0F172A]" : "border-[var(--border-default)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
              }`}
            >
              <Tag className="w-3 h-3" /> {c.category}
            </Link>
          ))}
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border-default)] text-start text-xs text-[var(--text-secondary)] uppercase tracking-wide">
                <th className="px-5 py-3 font-medium text-start">{t.colDocument}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colCategory}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colCustomer}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colOwner}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colVersion}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colUpdated}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colStatus}</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((d) => (
                <tr key={d.id} className="border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--bg-subtle)] transition">
                  <td className="px-5 py-3.5">
                    <Link href={`/documents/${d.id}`} className="flex items-center gap-3 group">
                      <div className="w-9 h-9 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4 text-[#F59E0B]" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-[var(--text-primary)] group-hover:text-[#2563EB] transition truncate">{d.title}</p>
                        <p className="text-xs text-[var(--text-muted)]">{d.number}</p>
                      </div>
                    </Link>
                  </td>
                  <td className="px-5 py-3.5 text-[var(--text-primary)]">{d.category}</td>
                  <td className="px-5 py-3.5 text-[var(--text-primary)]">{d.customer?.name || "—"}</td>
                  <td className="px-5 py-3.5 text-[var(--text-primary)]">{d.owner?.name || "—"}</td>
                  <td className="px-5 py-3.5 text-[var(--text-primary)]">v{d.currentVersion}</td>
                  <td className="px-5 py-3.5 text-[var(--text-secondary)]">{formatDate(d.updatedAt)}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={d.status} dict={dict} /></td>
                </tr>
              ))}
              {documents.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-[var(--text-muted)]">{t.noneFound}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
