"use client";

import { useTransition } from "react";
import { updateUserRole, toggleUserActive } from "./actions";
import { cn } from "@/lib/utils";
import type { RoleName } from "@prisma/client";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function RoleSelect({ userId, role, dict }: { userId: string; role: RoleName; dict: Dictionary }) {
  const [pending, startTransition] = useTransition();
  return (
    <select
      defaultValue={role}
      disabled={pending}
      onChange={(e) => startTransition(() => updateUserRole(userId, e.target.value as RoleName))}
      className="text-xs border border-[var(--border-default)] rounded-lg px-2 py-1.5 bg-[var(--bg-card)] disabled:opacity-60"
    >
      {(Object.keys(dict.roles) as RoleName[]).map((r) => (
        <option key={r} value={r}>{dict.roles[r]}</option>
      ))}
    </select>
  );
}

export function ActiveToggle({ userId, active, dict }: { userId: string; active: boolean; dict: Dictionary }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => startTransition(() => toggleUserActive(userId, !active))}
      className={cn(
        "text-[11px] font-medium px-2.5 py-1 rounded-full transition disabled:opacity-60",
        active ? "bg-green-50 text-[#22C55E]" : "bg-red-50 text-[#EF4444]"
      )}
    >
      {active ? dict.common.active : dict.common.disabled}
    </button>
  );
}
