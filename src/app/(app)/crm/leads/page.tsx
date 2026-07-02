import { prisma } from "@/lib/prisma";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { NewLeadButton } from "./NewLeadButton";
import { KanbanBoard } from "./KanbanBoard";

export default async function LeadsPage() {
  const [leads, customers, users, { dict }] = await Promise.all([
    prisma.lead.findMany({
      include: { customer: true, owner: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.customer.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    getDictionary(),
  ]);

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">{dict.leads.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">{dict.leads.subtitle}</p>
        </div>
        <NewLeadButton customers={customers} users={users} dict={dict} />
      </div>

      <KanbanBoard leads={leads} dict={dict} />
    </div>
  );
}
