"use client";

import { useTransition } from "react";
import { UserCheck } from "lucide-react";
import { assignCorrespondence } from "../actions";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function AssignForm({
  id,
  departments,
  users,
  currentDepartmentId,
  currentAssignedToId,
  dict,
}: {
  id: string;
  departments: { id: string; name: string }[];
  users: { id: string; name: string }[];
  currentDepartmentId: string | null;
  currentAssignedToId: string | null;
  dict: Dictionary;
}) {
  const [pending, startTransition] = useTransition();
  const t = dict.correspondence;

  return (
    <form
      action={(fd) => startTransition(() => assignCorrespondence(id, fd))}
      className="space-y-3"
    >
      <div>
        <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">{t.department}</label>
        <select name="departmentId" defaultValue={currentDepartmentId || ""} className="w-full px-3 py-2 rounded-lg border border-[var(--border-default)] text-sm">
          <option value="">{dict.common.none}</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">{t.assignTo}</label>
        <select name="assignedToId" defaultValue={currentAssignedToId || ""} className="w-full px-3 py-2 rounded-lg border border-[var(--border-default)] text-sm">
          <option value="">{dict.common.unassigned}</option>
          {users.map((u) => (
            <option key={u.id} value={u.id}>{u.name}</option>
          ))}
        </select>
      </div>
      <button
        disabled={pending}
        type="submit"
        className="w-full flex items-center justify-center gap-1.5 text-sm font-medium bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 rounded-lg transition disabled:opacity-60"
      >
        <UserCheck className="w-4 h-4" /> {t.assign}
      </button>
    </form>
  );
}
