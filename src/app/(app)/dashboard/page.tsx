import Link from "next/link";
import {
  Building2,
  Target,
  FileSignature,
  FileText,
  CheckSquare,
  CalendarClock,
  ArrowUpRight,
  Trophy,
  XCircle,
  Clock,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { Card, CardHeader } from "@/components/ui/Card";
import { KpiCard } from "@/components/dashboard/KpiCard";
import { PipelineFunnel } from "@/components/dashboard/PipelineFunnel";
import { RevenueTrend } from "@/components/dashboard/RevenueTrend";
import { StatusBadge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { formatCurrency, formatDate, formatDateTime, timeAgo } from "@/lib/utils";

const FUNNEL_STAGES = ["LEAD", "QUALIFIED", "OPPORTUNITY", "PROPOSAL", "NEGOTIATION"] as const;

export default async function DashboardPage() {
  const [user, { dict }] = await Promise.all([getCurrentUser(), getDictionary()]);
  const t = dict.dashboard;

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(startOfToday.getTime() + 86400000);
  const weekEnd = new Date(startOfToday.getTime() + 7 * 86400000);
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [
    customerCount,
    activeLeadCount,
    activeContractCount,
    documentCount,
    openTaskCount,
    meetingsThisWeekCount,
    todaysTasks,
    upcomingMeetings,
    recentDocuments,
    recentContracts,
    allLeads,
    recentActivities,
    contractsForTrend,
    wonCount,
    lostCount,
  ] = await Promise.all([
    prisma.customer.count(),
    prisma.lead.count({ where: { stage: { notIn: ["WON", "LOST"] } } }),
    prisma.contract.count({ where: { status: { in: ["ACTIVE", "RENEWAL_REMINDER"] } } }),
    prisma.document.count(),
    prisma.task.count({ where: { status: { notIn: ["COMPLETED"] } } }),
    prisma.meeting.count({ where: { startTime: { gte: startOfToday, lte: weekEnd } } }),
    prisma.task.findMany({
      where: { dueDate: { gte: startOfToday, lt: endOfToday } },
      include: { assignedTo: true, customer: true },
      orderBy: { priority: "desc" },
      take: 6,
    }),
    prisma.meeting.findMany({
      where: { startTime: { gte: now } },
      include: { customer: true, organizer: true },
      orderBy: { startTime: "asc" },
      take: 5,
    }),
    prisma.document.findMany({ include: { customer: true }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.contract.findMany({ include: { customer: true }, orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.lead.findMany(),
    prisma.activity.findMany({ include: { customer: true, actor: true }, orderBy: { createdAt: "desc" }, take: 8 }),
    prisma.contract.findMany({ where: { createdAt: { gte: sixMonthsAgo } }, select: { createdAt: true, value: true } }),
    prisma.lead.count({ where: { stage: "WON" } }),
    prisma.lead.count({ where: { stage: "LOST" } }),
  ]);

  const funnelData = FUNNEL_STAGES.map((stage) => {
    const leads = allLeads.filter((l) => l.stage === stage);
    return { stage: dict.statuses[stage], count: leads.length, value: leads.reduce((s, l) => s + l.value, 0) };
  });

  const trendMap = new Map<string, number>();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    trendMap.set(d.toLocaleDateString("en-US", { month: "short" }), 0);
  }
  for (const c of contractsForTrend) {
    const key = new Date(c.createdAt).toLocaleDateString("en-US", { month: "short" });
    if (trendMap.has(key)) trendMap.set(key, (trendMap.get(key) || 0) + c.value);
  }
  const trendData = Array.from(trendMap.entries()).map(([month, value]) => ({ month, value }));

  const pipelineValue = allLeads.filter((l) => !["WON", "LOST"].includes(l.stage)).reduce((s, l) => s + l.value, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">{t.welcomeBack}, {user?.name.split(" ")[0]}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">{formatDateTime(now)} · {t.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/crm/leads" className="text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 rounded-lg transition">
            + {t.newLead}
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard label={t.kpiCustomers} value={customerCount} icon={Building2} color="#2563EB" href="/crm/customers" />
        <KpiCard label={t.kpiActiveLeads} value={activeLeadCount} icon={Target} color="#06B6D4" href="/crm/leads" sub={formatCurrency(pipelineValue)} />
        <KpiCard label={t.kpiActiveContracts} value={activeContractCount} icon={FileSignature} color="#22C55E" href="/contracts" />
        <KpiCard label={t.kpiDocuments} value={documentCount} icon={FileText} color="#F59E0B" href="/documents" />
        <KpiCard label={t.kpiOpenTasks} value={openTaskCount} icon={CheckSquare} color="#EF4444" href="/tasks" />
        <KpiCard label={t.kpiMeetings} value={meetingsThisWeekCount} icon={CalendarClock} color="#0F172A" href="/calendar" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Sales chart */}
        <Card className="xl:col-span-2">
          <CardHeader title={t.contractValueTrend} subtitle={t.last6Months} />
          <div className="px-3 pb-4">
            <RevenueTrend data={trendData} />
          </div>
        </Card>

        {/* Pipeline funnel */}
        <Card>
          <CardHeader title={t.salesPipeline} subtitle={t.openOpportunities} />
          <div className="px-5 py-4">
            <PipelineFunnel data={funnelData} />
            <div className="grid grid-cols-2 gap-3 mt-5 pt-4 border-t border-[var(--border-default)]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center">
                  <Trophy className="w-4 h-4 text-[#22C55E]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">{wonCount}</p>
                  <p className="text-[11px] text-[var(--text-secondary)]">{t.won}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center">
                  <XCircle className="w-4 h-4 text-[#EF4444]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[var(--text-primary)]">{lostCount}</p>
                  <p className="text-[11px] text-[var(--text-secondary)]">{t.lost}</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's tasks */}
        <Card>
          <CardHeader title={t.todaysTasks} subtitle={`${todaysTasks.length} ${t.dueToday}`} action={<Link href="/tasks" className="text-xs text-[#2563EB] font-medium flex items-center gap-0.5">{dict.common.viewAll} <ArrowUpRight className="w-3 h-3 rtl:-scale-x-100" /></Link>} />
          <div className="px-5 py-3 space-y-3">
            {todaysTasks.length === 0 && <p className="text-sm text-[var(--text-muted)] py-4 text-center">{t.noTasksToday}</p>}
            {todaysTasks.map((task) => (
              <div key={task.id} className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: task.priority === "URGENT" ? "#EF4444" : task.priority === "HIGH" ? "#F59E0B" : "#94A3B8" }} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-[var(--text-primary)] font-medium truncate">{task.title}</p>
                  <p className="text-xs text-[var(--text-secondary)] truncate">{task.customer?.name} · {task.assignedTo?.name}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Upcoming meetings */}
        <Card>
          <CardHeader title={t.upcomingMeetings} action={<Link href="/calendar" className="text-xs text-[#2563EB] font-medium flex items-center gap-0.5">{dict.common.viewAll} <ArrowUpRight className="w-3 h-3 rtl:-scale-x-100" /></Link>} />
          <div className="px-5 py-3 space-y-3">
            {upcomingMeetings.length === 0 && <p className="text-sm text-[var(--text-muted)] py-4 text-center">{t.noUpcomingMeetings}</p>}
            {upcomingMeetings.map((m) => (
              <div key={m.id} className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-blue-50 flex flex-col items-center justify-center shrink-0">
                  <Clock className="w-4 h-4 text-[#2563EB]" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-[var(--text-primary)] font-medium truncate">{m.title}</p>
                  <p className="text-xs text-[var(--text-secondary)] truncate">{formatDateTime(m.startTime)}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent activity */}
        <Card>
          <CardHeader title={t.recentActivity} />
          <div className="px-5 py-3 space-y-4 max-h-[280px] overflow-y-auto scrollbar-thin">
            {recentActivities.map((a) => (
              <div key={a.id} className="flex items-start gap-3">
                <Avatar name={a.actor?.name || "?"} color={a.actor?.avatarColor || "#94A3B8"} size="xs" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-[var(--text-primary)] leading-snug">
                    <span className="font-medium">{a.actor?.name}</span> · {a.title}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{a.customer?.name} · {timeAgo(a.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent documents */}
        <Card>
          <CardHeader title={t.recentDocuments} action={<Link href="/documents" className="text-xs text-[#2563EB] font-medium flex items-center gap-0.5">{dict.common.viewAll} <ArrowUpRight className="w-3 h-3 rtl:-scale-x-100" /></Link>} />
          <div className="divide-y divide-[var(--border-subtle)]">
            {recentDocuments.map((d) => (
              <Link href={`/documents/${d.id}`} key={d.id} className="flex items-center justify-between px-5 py-3 hover:bg-[var(--bg-subtle)] transition">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">{d.title}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{d.number} · {d.customer?.name}</p>
                </div>
                <StatusBadge status={d.status} dict={dict} />
              </Link>
            ))}
          </div>
        </Card>

        {/* Recent contracts */}
        <Card>
          <CardHeader title={t.recentContracts} action={<Link href="/contracts" className="text-xs text-[#2563EB] font-medium flex items-center gap-0.5">{dict.common.viewAll} <ArrowUpRight className="w-3 h-3 rtl:-scale-x-100" /></Link>} />
          <div className="divide-y divide-[var(--border-subtle)]">
            {recentContracts.map((c) => (
              <Link href={`/contracts/${c.id}`} key={c.id} className="flex items-center justify-between px-5 py-3 hover:bg-[var(--bg-subtle)] transition">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">{c.title}</p>
                  <p className="text-xs text-[var(--text-secondary)]">{c.number} · {formatCurrency(c.value, c.currency)} · {formatDate(c.endDate)}</p>
                </div>
                <StatusBadge status={c.status} dict={dict} />
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
