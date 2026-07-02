import { prisma } from "@/lib/prisma";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { Card, CardHeader } from "@/components/ui/Card";
import { HorizontalBarList } from "@/components/reports/HorizontalBarList";
import { formatCurrency } from "@/lib/utils";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export default async function ReportsPage() {
  const [
    leads,
    customers,
    documents,
    contracts,
    tasks,
    activities,
    users,
    departments,
    correspondences,
    { dict },
  ] = await Promise.all([
    prisma.lead.findMany(),
    prisma.customer.findMany(),
    prisma.document.findMany(),
    prisma.contract.findMany(),
    prisma.task.findMany({ include: { assignedTo: true } }),
    prisma.activity.findMany(),
    prisma.user.findMany({ include: { ownedLeads: true, assignedTasks: true, managedCustomers: true } }),
    prisma.department.findMany({ include: { documents: true, correspondences: true, users: true } }),
    prisma.correspondence.findMany(),
    getDictionary(),
  ]);
  const t = dict.reports;

  const translateLabel = (key: string) => dict.statuses[key as keyof Dictionary["statuses"]] ?? key.replaceAll("_", " ");

  const groupCount = <T,>(items: T[], key: (item: T) => string, translate = false) => {
    const map = new Map<string, number>();
    for (const item of items) {
      const k = key(item);
      map.set(k, (map.get(k) || 0) + 1);
    }
    return Array.from(map.entries()).map(([label, value]) => ({ label: translate ? translateLabel(label) : label, value })).sort((a, b) => b.value - a.value);
  };

  const groupSum = <T,>(items: T[], key: (item: T) => string, value: (item: T) => number, translate = false) => {
    const map = new Map<string, number>();
    for (const item of items) {
      const k = key(item);
      map.set(k, (map.get(k) || 0) + value(item));
    }
    return Array.from(map.entries()).map(([label, value]) => ({ label: translate ? translateLabel(label) : label, value })).sort((a, b) => b.value - a.value);
  };

  const salesByStage = groupSum(leads, (l) => l.stage, (l) => l.value, true);
  const won = leads.filter((l) => l.stage === "WON");
  const lost = leads.filter((l) => l.stage === "LOST");
  const winRate = won.length + lost.length > 0 ? Math.round((won.length / (won.length + lost.length)) * 100) : 0;

  const customersByStatus = groupCount(customers, (c) => c.status, true);
  const customersByIndustry = groupCount(customers.filter((c) => c.industry), (c) => c.industry!);

  const documentsByStatus = groupCount(documents, (d) => d.status, true);
  const documentsByCategory = groupCount(documents, (d) => d.category);

  const contractsByStatus = groupCount(contracts, (c) => c.status, true);
  const totalContractValue = contracts.reduce((s, c) => s + c.value, 0);
  const activeContractValue = contracts.filter((c) => c.status === "ACTIVE").reduce((s, c) => s + c.value, 0);

  const employeeLeaderboard = users
    .filter((u) => u.assignedTasks.length > 0 || u.ownedLeads.length > 0 || u.managedCustomers.length > 0)
    .map((u) => ({
      name: u.name,
      tasksCompleted: u.assignedTasks.filter((task) => task.status === "COMPLETED").length,
      leadsWon: u.ownedLeads.filter((l) => l.stage === "WON").length,
      customers: u.managedCustomers.length,
    }))
    .sort((a, b) => b.leadsWon - a.leadsWon);

  const departmentActivity = departments.map((d) => ({
    label: d.name,
    value: d.documents.length + d.correspondences.length,
  })).sort((a, b) => b.value - a.value);

  const activitiesByType = groupCount(activities, (a) => a.type);
  const tasksByStatus = groupCount(tasks, (task) => task.status, true);
  const overdueTasks = tasks.filter((task) => task.dueDate && new Date(task.dueDate) < new Date() && task.status !== "COMPLETED").length;

  const correspondenceByStatus = groupCount(correspondences, (c) => c.status);
  void correspondenceByStatus;

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{t.title}</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-0.5">{t.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader title={t.sales} subtitle={`${t.winRate} ${winRate}% · ${won.length} ${dict.statuses.WON} / ${lost.length} ${dict.statuses.LOST}`} />
          <div className="px-5 pb-5">
            <HorizontalBarList data={salesByStage} valueFormatter={(v) => formatCurrency(v)} />
          </div>
        </Card>

        <Card>
          <CardHeader title={t.customers} subtitle={`${customers.length} ${t.byStatus}`} />
          <div className="px-5 pb-5 grid grid-cols-2 gap-6">
            <HorizontalBarList data={customersByStatus} />
            <HorizontalBarList data={customersByIndustry.slice(0, 5)} />
          </div>
        </Card>

        <Card>
          <CardHeader title={t.documents} subtitle={`${documents.length} ${t.byStatusCategory}`} />
          <div className="px-5 pb-5 grid grid-cols-2 gap-6">
            <HorizontalBarList data={documentsByStatus} />
            <HorizontalBarList data={documentsByCategory} />
          </div>
        </Card>

        <Card>
          <CardHeader title={t.contracts} subtitle={`${formatCurrency(activeContractValue)} ${t.active} ${t.ofTotal} ${formatCurrency(totalContractValue)} ${t.total}`} />
          <div className="px-5 pb-5">
            <HorizontalBarList data={contractsByStatus} />
          </div>
        </Card>

        <Card>
          <CardHeader title={t.employees} subtitle={t.leaderboard} />
          <div className="px-5 pb-5 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-start text-xs text-[var(--text-secondary)] uppercase">
                  <th className="py-2 font-medium text-start">{t.colName}</th>
                  <th className="py-2 font-medium text-center">{t.colCustomers}</th>
                  <th className="py-2 font-medium text-center">{t.colLeadsWon}</th>
                  <th className="py-2 font-medium text-center">{t.colTasksDone}</th>
                </tr>
              </thead>
              <tbody>
                {employeeLeaderboard.map((e) => (
                  <tr key={e.name} className="border-t border-[var(--border-subtle)]">
                    <td className="py-2 font-medium text-[var(--text-primary)]">{e.name}</td>
                    <td className="py-2 text-center tabular-nums">{e.customers}</td>
                    <td className="py-2 text-center tabular-nums">{e.leadsWon}</td>
                    <td className="py-2 text-center tabular-nums">{e.tasksCompleted}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <CardHeader title={t.departments} subtitle={t.departmentsSubtitle} />
          <div className="px-5 pb-5">
            <HorizontalBarList data={departmentActivity} />
          </div>
        </Card>

        <Card>
          <CardHeader title={t.activities} subtitle={`${activities.length} ${t.loggedEvents}`} />
          <div className="px-5 pb-5">
            <HorizontalBarList data={activitiesByType} />
          </div>
        </Card>

        <Card>
          <CardHeader title={t.tasks} subtitle={`${overdueTasks} ${t.overdue}`} />
          <div className="px-5 pb-5">
            <HorizontalBarList data={tasksByStatus} />
          </div>
        </Card>
      </div>
    </div>
  );
}
