import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, Building2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { formatDateTime } from "@/lib/utils";
import { StatusAdvancer } from "../StatusAdvancer";
import { AssignForm } from "./AssignForm";

export default async function CorrespondenceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [item, departments, users, { dict }] = await Promise.all([
    prisma.correspondence.findUnique({
      where: { id },
      include: { department: true, assignedTo: true, customer: true },
    }),
    prisma.department.findMany({ orderBy: { name: "asc" } }),
    prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    getDictionary(),
  ]);

  if (!item) notFound();
  const t = dict.correspondence;

  return (
    <div className="space-y-5 animate-fade-in">
      <Card className="p-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${item.direction === "INCOMING" ? "bg-cyan-50" : "bg-blue-50"}`}>
              {item.direction === "INCOMING" ? <ArrowDownLeft className="w-7 h-7 text-[#06B6D4] rtl:-scale-x-100" /> : <ArrowUpRight className="w-7 h-7 text-[#2563EB] rtl:-scale-x-100" />}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-[var(--text-primary)]">{item.subject}</h1>
                <StatusBadge status={item.status} dict={dict} />
              </div>
              <p className="text-sm text-[var(--text-secondary)] mt-1">{item.number} · {dict.statuses[item.direction]} · {formatDateTime(item.createdAt)}</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">{item.fromParty} → {item.toParty}</p>
            </div>
          </div>
          <StatusAdvancer id={item.id} status={item.status} dict={dict} />
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 p-5">
          <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3">{t.message}</h4>
          <p className="text-sm text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed">{item.body || t.noContent}</p>
        </Card>

        <div className="space-y-5">
          {item.customer && (
            <Card className="p-5">
              <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3">{t.relatedCustomerTitle}</h4>
              <Link href={`/crm/customers/${item.customer.id}`} className="flex items-center gap-2.5 hover:text-[#2563EB] transition">
                <Building2 className="w-4 h-4 text-[var(--text-secondary)]" />
                <span className="text-sm text-[var(--text-primary)]">{item.customer.name}</span>
              </Link>
            </Card>
          )}

          {item.assignedTo && (
            <Card className="p-5">
              <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3">{t.currentlyAssigned}</h4>
              <div className="flex items-center gap-2.5">
                <Avatar name={item.assignedTo.name} color={item.assignedTo.avatarColor} size="sm" />
                <div>
                  <p className="text-sm text-[var(--text-primary)] font-medium">{item.assignedTo.name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{item.department?.name}</p>
                </div>
              </div>
            </Card>
          )}

          <Card className="p-5">
            <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-3">{t.reassign}</h4>
            <AssignForm
              id={item.id}
              departments={departments}
              users={users}
              currentDepartmentId={item.departmentId}
              currentAssignedToId={item.assignedToId}
              dict={dict}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
