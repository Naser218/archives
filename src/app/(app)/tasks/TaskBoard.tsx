"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Star, Building2, Loader2 } from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import { Avatar } from "@/components/ui/Avatar";
import { updateTaskStatus, evaluateTask } from "./actions";
import type { TaskStatus, TaskPriority } from "@prisma/client";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

type TaskCard = {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: Date | null;
  evaluation: number | null;
  assignedTo: { id: string; name: string; avatarColor: string } | null;
  customer: { id: string; name: string } | null;
};

const COLUMN_KEYS: { key: TaskStatus; color: string }[] = [
  { key: "TODO", color: "#94A3B8" },
  { key: "IN_PROGRESS", color: "#2563EB" },
  { key: "COMPLETED", color: "#22C55E" },
  { key: "EVALUATION", color: "#06B6D4" },
];

const PRIORITY_COLOR: Record<TaskPriority, string> = {
  LOW: "#94A3B8",
  MEDIUM: "#06B6D4",
  HIGH: "#F59E0B",
  URGENT: "#EF4444",
};

function StarRating({ taskId, current }: { taskId: string; current: number | null }) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex items-center gap-0.5 mt-2">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          disabled={pending}
          onClick={() => startTransition(() => evaluateTask(taskId, n))}
          className="disabled:opacity-50"
        >
          <Star className={cn("w-3.5 h-3.5", (current || 0) >= n ? "text-[#F59E0B] fill-[#F59E0B]" : "text-[var(--border-default)]")} />
        </button>
      ))}
      {pending && <Loader2 className="w-3 h-3 animate-spin text-[var(--text-muted)] ms-1" />}
    </div>
  );
}

export function TaskBoard({ tasks, dict }: { tasks: TaskCard[]; dict: Dictionary }) {
  const [items, setItems] = useState(tasks);
  const [dragId, setDragId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function onDrop(status: TaskStatus) {
    if (!dragId) return;
    setItems((prev) => prev.map((t) => (t.id === dragId ? { ...t, status } : t)));
    startTransition(() => {
      updateTaskStatus(dragId, status);
    });
    setDragId(null);
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin">
      {COLUMN_KEYS.map((col) => {
        const colTasks = items.filter((t) => t.status === col.key);
        return (
          <div key={col.key} onDragOver={(e) => e.preventDefault()} onDrop={() => onDrop(col.key)} className="w-72 shrink-0 flex flex-col">
            <div className="flex items-center gap-2 px-1 mb-3">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: col.color }} />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">{dict.statuses[col.key]}</h3>
              <span className="text-xs text-[var(--text-muted)] bg-[var(--bg-subtle)] px-1.5 py-0.5 rounded-full">{colTasks.length}</span>
            </div>
            <div className="flex-1 space-y-2.5 min-h-[120px] rounded-xl bg-[var(--bg-subtle)]/60 p-2">
              {colTasks.map((task) => (
                <div
                  key={task.id}
                  draggable
                  onDragStart={() => setDragId(task.id)}
                  className={cn(
                    "bg-[var(--bg-card)] rounded-xl border border-[var(--border-default)] p-3.5 shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition",
                    dragId === task.id && "opacity-50"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-[var(--text-primary)] leading-snug">{task.title}</p>
                    <span className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: PRIORITY_COLOR[task.priority] }} title={task.priority} />
                  </div>
                  {task.customer && (
                    <Link href={`/crm/customers/${task.customer.id}`} className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[#2563EB] mt-1.5">
                      <Building2 className="w-3 h-3" /> {task.customer.name}
                    </Link>
                  )}
                  <div className="flex items-center justify-between mt-2.5">
                    {task.assignedTo ? (
                      <div className="flex items-center gap-1.5">
                        <Avatar name={task.assignedTo.name} color={task.assignedTo.avatarColor} size="xs" />
                        <span className="text-xs text-[var(--text-secondary)]">{task.assignedTo.name.split(" ")[0]}</span>
                      </div>
                    ) : <span />}
                    {task.dueDate && <span className="text-[10px] text-[var(--text-muted)]">{formatDate(task.dueDate)}</span>}
                  </div>
                  {(col.key === "COMPLETED" || col.key === "EVALUATION") && (
                    <StarRating taskId={task.id} current={task.evaluation} />
                  )}
                </div>
              ))}
              {colTasks.length === 0 && <p className="text-xs text-[var(--text-faint)] text-center py-6">{dict.tasks.dropHere}</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
