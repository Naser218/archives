import { prisma } from "@/lib/prisma";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { NewTaskButton } from "./NewTaskButton";
import { TaskBoard } from "./TaskBoard";

export default async function TasksPage() {
  const [tasks, users, customers, { dict }] = await Promise.all([
    prisma.task.findMany({
      include: { assignedTo: true, customer: true },
      orderBy: { dueDate: "asc" },
    }),
    prisma.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.customer.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    getDictionary(),
  ]);

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">{dict.tasks.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">{dict.tasks.subtitle}</p>
        </div>
        <NewTaskButton users={users} customers={customers} dict={dict} />
      </div>

      <TaskBoard tasks={tasks} dict={dict} />
    </div>
  );
}
