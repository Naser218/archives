import { notFound } from "next/navigation";
import Link from "next/link";
import {
  Building2, Mail, Phone, Globe, MapPin, User as UserIcon,
  Contact as ContactIcon, Activity as ActivityIcon, CalendarClock, CheckSquare,
  FileText, FileSignature, Receipt, StickyNote, GitCommitVertical,
  Star, Clock,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { StatusBadge } from "@/components/ui/Badge";
import { formatCurrency, formatDate, formatDateTime, timeAgo } from "@/lib/utils";
import { CustomerTabs, type TabDef } from "@/components/crm/CustomerTabs";
import { AddContactButton } from "./AddContactButton";
import { AddNoteButton } from "./AddNoteButton";
import { EditCustomerButton } from "./EditCustomerButton";
import { RoleName } from "@prisma/client";

const ACTIVITY_ICON: Record<string, typeof ActivityIcon> = {
  CREATED: Star,
  MEETING: CalendarClock,
  PROPOSAL: FileText,
  CONTRACT: FileSignature,
  DOCUMENT: FileText,
  SUPPORT: ActivityIcon,
  NOTE: StickyNote,
  TASK: CheckSquare,
};

export default async function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const [customer, contacts, activities, meetings, tasks, documents, contracts, invoices, notes, managers, { dict }] = await Promise.all([
    prisma.customer.findUnique({ where: { id }, include: { accountManager: true } }),
    prisma.contact.findMany({ where: { customerId: id }, orderBy: [{ isPrimary: "desc" }, { createdAt: "asc" }] }),
    prisma.activity.findMany({ where: { customerId: id }, include: { actor: true }, orderBy: { createdAt: "desc" } }),
    prisma.meeting.findMany({ where: { customerId: id }, include: { organizer: true }, orderBy: { startTime: "desc" } }),
    prisma.task.findMany({ where: { customerId: id }, include: { assignedTo: true }, orderBy: { dueDate: "asc" } }),
    prisma.document.findMany({ where: { customerId: id }, orderBy: { createdAt: "desc" } }),
    prisma.contract.findMany({ where: { customerId: id }, orderBy: { createdAt: "desc" } }),
    prisma.invoice.findMany({ where: { customerId: id }, orderBy: { issueDate: "desc" } }),
    prisma.note.findMany({ where: { customerId: id }, include: { author: true }, orderBy: { createdAt: "desc" } }),
    prisma.user.findMany({ where: { role: { in: [RoleName.SALES_MANAGER, RoleName.SALES_EMPLOYEE, RoleName.GENERAL_MANAGER] } }, orderBy: { name: "asc" } }),
    getDictionary(),
  ]);

  if (!customer) notFound();
  const t = dict.customerDetail;

  const totalContractValue = contracts.reduce((s, c) => s + c.value, 0);
  const openTasks = tasks.filter((task) => task.status !== "COMPLETED").length;

  const tabs: TabDef[] = [
    {
      id: "info",
      label: t.tabInfo,
      icon: <UserIcon className="w-4 h-4" />,
      content: (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-semibold text-[var(--text-primary)]">{t.customerInformation}</h4>
              <EditCustomerButton customer={customer} managers={managers} dict={dict} />
            </div>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-[var(--text-secondary)]">{t.code}</dt><dd className="font-medium text-[var(--text-primary)]">{customer.code}</dd></div>
              <div className="flex justify-between"><dt className="text-[var(--text-secondary)]">{t.type}</dt><dd className="font-medium text-[var(--text-primary)]">{customer.type}</dd></div>
              <div className="flex justify-between"><dt className="text-[var(--text-secondary)]">{t.industry}</dt><dd className="font-medium text-[var(--text-primary)]">{customer.industry || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-[var(--text-secondary)]">{t.email}</dt><dd className="font-medium text-[var(--text-primary)]">{customer.email || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-[var(--text-secondary)]">{t.phone}</dt><dd className="font-medium text-[var(--text-primary)]">{customer.phone || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-[var(--text-secondary)]">{t.website}</dt><dd className="font-medium text-[var(--text-primary)]">{customer.website || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-[var(--text-secondary)]">{t.address}</dt><dd className="font-medium text-[var(--text-primary)] text-end">{customer.address || "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-[var(--text-secondary)]">{t.created}</dt><dd className="font-medium text-[var(--text-primary)]">{formatDate(customer.createdAt)}</dd></div>
            </dl>
          </Card>
          <Card className="p-5">
            <h4 className="text-sm font-semibold text-[var(--text-primary)] mb-4">{t.snapshot}</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-default)]">
                <p className="text-xs text-[var(--text-secondary)]">{t.totalContractValue}</p>
                <p className="text-lg font-bold text-[var(--text-primary)] mt-1">{formatCurrency(totalContractValue)}</p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-default)]">
                <p className="text-xs text-[var(--text-secondary)]">{t.openTasks}</p>
                <p className="text-lg font-bold text-[var(--text-primary)] mt-1">{openTasks}</p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-default)]">
                <p className="text-xs text-[var(--text-secondary)]">{t.contacts}</p>
                <p className="text-lg font-bold text-[var(--text-primary)] mt-1">{contacts.length}</p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-default)]">
                <p className="text-xs text-[var(--text-secondary)]">{t.documents}</p>
                <p className="text-lg font-bold text-[var(--text-primary)] mt-1">{documents.length}</p>
              </div>
            </div>
            {customer.accountManager && (
              <div className="mt-4 pt-4 border-t border-[var(--border-default)] flex items-center gap-3">
                <Avatar name={customer.accountManager.name} color={customer.accountManager.avatarColor} size="md" />
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">{customer.accountManager.name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{t.accountManager} · {customer.accountManager.title}</p>
                </div>
              </div>
            )}
          </Card>
        </div>
      ),
    },
    {
      id: "contacts",
      label: t.tabContacts,
      icon: <ContactIcon className="w-4 h-4" />,
      count: contacts.length,
      content: (
        <Card>
          <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-default)]">
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">{t.tabContacts}</h4>
            <AddContactButton customerId={customer.id} dict={dict} />
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {contacts.map((c) => (
              <div key={c.id} className="flex items-center justify-between px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <Avatar name={c.name} color="#64748B" size="sm" />
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)] flex items-center gap-1.5">
                      {c.name}
                      {c.isPrimary && <Star className="w-3 h-3 text-[#F59E0B] fill-[#F59E0B]" />}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">{c.position || "—"}</p>
                  </div>
                </div>
                <div className="text-xs text-[var(--text-secondary)] text-end space-y-0.5">
                  {c.email && <p>{c.email}</p>}
                  {c.phone && <p>{c.phone}</p>}
                </div>
              </div>
            ))}
            {contacts.length === 0 && <p className="text-center text-sm text-[var(--text-muted)] py-8">{t.noContacts}</p>}
          </div>
        </Card>
      ),
    },
    {
      id: "activities",
      label: t.tabActivities,
      icon: <ActivityIcon className="w-4 h-4" />,
      count: activities.length,
      content: (
        <Card className="p-5">
          <div className="space-y-5">
            {activities.map((a) => {
              const Icon = ACTIVITY_ICON[a.type] || ActivityIcon;
              return (
                <div key={a.id} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-[#2563EB]" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-[var(--text-primary)]">{a.title}</p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">{a.actor?.name} · {timeAgo(a.createdAt)}</p>
                  </div>
                </div>
              );
            })}
            {activities.length === 0 && <p className="text-center text-sm text-[var(--text-muted)] py-8">{t.noActivity}</p>}
          </div>
        </Card>
      ),
    },
    {
      id: "meetings",
      label: t.tabMeetings,
      icon: <CalendarClock className="w-4 h-4" />,
      count: meetings.length,
      content: (
        <Card className="divide-y divide-[var(--border-subtle)]">
          {meetings.map((m) => (
            <div key={m.id} className="flex items-center justify-between px-5 py-3.5">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{m.title}</p>
                <p className="text-xs text-[var(--text-secondary)]">{formatDateTime(m.startTime)} · {m.location}</p>
              </div>
              <StatusBadge status={m.status} dict={dict} />
            </div>
          ))}
          {meetings.length === 0 && <p className="text-center text-sm text-[var(--text-muted)] py-8">{t.noMeetings}</p>}
        </Card>
      ),
    },
    {
      id: "tasks",
      label: t.tabTasks,
      icon: <CheckSquare className="w-4 h-4" />,
      count: tasks.length,
      content: (
        <Card className="divide-y divide-[var(--border-subtle)]">
          {tasks.map((task) => (
            <div key={task.id} className="flex items-center justify-between px-5 py-3.5">
              <div className="flex items-center gap-3">
                <Avatar name={task.assignedTo?.name || "?"} color={task.assignedTo?.avatarColor || "#94A3B8"} size="xs" />
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">{task.title}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{t.due} {formatDate(task.dueDate)}</p>
                </div>
              </div>
              <StatusBadge status={task.status} dict={dict} />
            </div>
          ))}
          {tasks.length === 0 && <p className="text-center text-sm text-[var(--text-muted)] py-8">{t.noTasks}</p>}
        </Card>
      ),
    },
    {
      id: "documents",
      label: t.tabDocuments,
      icon: <FileText className="w-4 h-4" />,
      count: documents.length,
      content: (
        <Card className="divide-y divide-[var(--border-subtle)]">
          {documents.map((d) => (
            <Link key={d.id} href={`/documents/${d.id}`} className="flex items-center justify-between px-5 py-3.5 hover:bg-[var(--bg-subtle)] transition">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{d.title}</p>
                <p className="text-xs text-[var(--text-secondary)]">{d.number} · {d.category}</p>
              </div>
              <StatusBadge status={d.status} dict={dict} />
            </Link>
          ))}
          {documents.length === 0 && <p className="text-center text-sm text-[var(--text-muted)] py-8">{t.noDocuments}</p>}
        </Card>
      ),
    },
    {
      id: "contracts",
      label: t.tabContracts,
      icon: <FileSignature className="w-4 h-4" />,
      count: contracts.length,
      content: (
        <Card className="divide-y divide-[var(--border-subtle)]">
          {contracts.map((c) => (
            <Link key={c.id} href={`/contracts/${c.id}`} className="flex items-center justify-between px-5 py-3.5 hover:bg-[var(--bg-subtle)] transition">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{c.title}</p>
                <p className="text-xs text-[var(--text-secondary)]">{c.number} · {formatCurrency(c.value, c.currency)} · {t.ends} {formatDate(c.endDate)}</p>
              </div>
              <StatusBadge status={c.status} dict={dict} />
            </Link>
          ))}
          {contracts.length === 0 && <p className="text-center text-sm text-[var(--text-muted)] py-8">{t.noContracts}</p>}
        </Card>
      ),
    },
    {
      id: "invoices",
      label: t.tabInvoices,
      icon: <Receipt className="w-4 h-4" />,
      count: invoices.length,
      content: (
        <Card className="divide-y divide-[var(--border-subtle)]">
          {invoices.map((inv) => (
            <div key={inv.id} className="flex items-center justify-between px-5 py-3.5">
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">{inv.number}</p>
                <p className="text-xs text-[var(--text-secondary)]">{t.issued} {formatDate(inv.issueDate)} · {t.due} {formatDate(inv.dueDate)}</p>
              </div>
              <div className="text-end">
                <p className="text-sm font-semibold text-[var(--text-primary)]">{formatCurrency(inv.amount, inv.currency)}</p>
                <StatusBadge status={inv.status} dict={dict} />
              </div>
            </div>
          ))}
          {invoices.length === 0 && <p className="text-center text-sm text-[var(--text-muted)] py-8">{t.noInvoices}</p>}
        </Card>
      ),
    },
    {
      id: "notes",
      label: t.tabNotes,
      icon: <StickyNote className="w-4 h-4" />,
      count: notes.length,
      content: (
        <Card>
          <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-default)]">
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">{t.tabNotes}</h4>
            <AddNoteButton customerId={customer.id} dict={dict} />
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {notes.map((n) => (
              <div key={n.id} className="px-5 py-3.5">
                <p className="text-sm text-[var(--text-primary)]">{n.body}</p>
                <p className="text-xs text-[var(--text-muted)] mt-1.5">{n.author?.name} · {timeAgo(n.createdAt)}</p>
              </div>
            ))}
            {notes.length === 0 && <p className="text-center text-sm text-[var(--text-muted)] py-8">{t.noNotes}</p>}
          </div>
        </Card>
      ),
    },
    {
      id: "timeline",
      label: t.tabTimeline,
      icon: <GitCommitVertical className="w-4 h-4" />,
      content: (
        <Card className="p-6">
          {activities.length === 0 ? (
            <p className="text-center text-sm text-[var(--text-muted)] py-8">{t.noTimeline}</p>
          ) : (
            <ol className="relative border-s-2 border-[var(--border-default)] ms-3 space-y-8">
              {activities.map((a) => {
                const Icon = ACTIVITY_ICON[a.type] || ActivityIcon;
                return (
                  <li key={a.id} className="ms-6">
                    <span className="absolute flex items-center justify-center w-7 h-7 rounded-full bg-[#2563EB] -start-[15px] ring-4 ring-[var(--bg-card)]">
                      <Icon className="w-3.5 h-3.5 text-white" />
                    </span>
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{a.title}</p>
                    </div>
                    <time className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                      <Clock className="w-3 h-3" /> {formatDateTime(a.createdAt)} · {a.actor?.name}
                    </time>
                  </li>
                );
              })}
            </ol>
          )}
        </Card>
      ),
    },
  ];

  return (
    <div className="space-y-5 animate-fade-in">
      <Card className="p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-5 justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
              <Building2 className="w-8 h-8 text-[#2563EB]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-[var(--text-primary)]">{customer.name}</h1>
                <StatusBadge status={customer.status} dict={dict} />
              </div>
              <p className="text-sm text-[var(--text-secondary)] mt-1">{customer.code} · {customer.industry || "—"}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-[var(--text-secondary)]">
                {customer.email && <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" />{customer.email}</span>}
                {customer.phone && <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" />{customer.phone}</span>}
                {customer.website && <span className="flex items-center gap-1"><Globe className="w-3.5 h-3.5" />{customer.website}</span>}
                {customer.address && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{customer.address}</span>}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {customer.accountManager && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-default)]">
                <Avatar name={customer.accountManager.name} color={customer.accountManager.avatarColor} size="sm" />
                <div>
                  <p className="text-xs text-[var(--text-secondary)]">{t.accountManager}</p>
                  <p className="text-sm font-medium text-[var(--text-primary)]">{customer.accountManager.name}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </Card>

      <CustomerTabs tabs={tabs} />
    </div>
  );
}
