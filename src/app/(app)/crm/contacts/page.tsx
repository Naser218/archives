import Link from "next/link";
import { Star, Mail, Phone } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";

export default async function ContactsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [params, { dict }] = await Promise.all([searchParams, getDictionary()]);
  const q = params.q?.trim() || "";
  const t = dict.contacts;

  const contacts = await prisma.contact.findMany({
    where: q
      ? {
          OR: [
            { name: { contains: q } },
            { email: { contains: q } },
            { position: { contains: q } },
          ],
        }
      : {},
    include: { customer: true },
    orderBy: [{ isPrimary: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{t.title}</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-0.5">{contacts.length} {t.subtitleCount}</p>
      </div>

      <Card className="p-4">
        <form>
          <input
            name="q"
            defaultValue={q}
            placeholder={t.searchPlaceholder}
            className="w-full px-3 py-2 rounded-lg border border-[var(--border-default)] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
          />
        </form>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border-default)] text-start text-xs text-[var(--text-secondary)] uppercase tracking-wide">
                <th className="px-5 py-3 font-medium text-start">{t.colContact}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colPosition}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colCustomer}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colPhone}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colEmail}</th>
              </tr>
            </thead>
            <tbody>
              {contacts.map((c) => (
                <tr key={c.id} className="border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--bg-subtle)] transition">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar name={c.name} color="#64748B" size="sm" />
                      <span className="font-medium text-[var(--text-primary)] flex items-center gap-1.5">
                        {c.name}
                        {c.isPrimary && <Star className="w-3 h-3 text-[#F59E0B] fill-[#F59E0B]" />}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-[var(--text-primary)]">{c.position || "—"}</td>
                  <td className="px-5 py-3.5">
                    <Link href={`/crm/customers/${c.customerId}`} className="text-[#2563EB] font-medium hover:underline">
                      {c.customer.name}
                    </Link>
                  </td>
                  <td className="px-5 py-3.5 text-[var(--text-secondary)]">
                    {c.phone && <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" />{c.phone}</span>}
                  </td>
                  <td className="px-5 py-3.5 text-[var(--text-secondary)]">
                    {c.email && <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" />{c.email}</span>}
                  </td>
                </tr>
              ))}
              {contacts.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-[var(--text-muted)]">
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
