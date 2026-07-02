"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { GripVertical, Building2, User as UserIcon } from "lucide-react";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { updateLeadStage } from "./actions";
import type { LeadStage } from "@prisma/client";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

type LeadCard = {
  id: string;
  title: string;
  value: number;
  currency: string;
  stage: LeadStage;
  expectedCloseDate: Date | null;
  customer: { id: string; name: string } | null;
  owner: { id: string; name: string; avatarColor: string } | null;
};

const STAGE_KEYS: { key: LeadStage; color: string }[] = [
  { key: "LEAD", color: "#94A3B8" },
  { key: "QUALIFIED", color: "#06B6D4" },
  { key: "OPPORTUNITY", color: "#2563EB" },
  { key: "PROPOSAL", color: "#F59E0B" },
  { key: "NEGOTIATION", color: "#F97316" },
  { key: "WON", color: "#22C55E" },
  { key: "LOST", color: "#EF4444" },
];

export function KanbanBoard({ leads, dict }: { leads: LeadCard[]; dict: Dictionary }) {
  const [items, setItems] = useState(leads);
  const [dragId, setDragId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function onDrop(stage: LeadStage) {
    if (!dragId) return;
    setItems((prev) => prev.map((l) => (l.id === dragId ? { ...l, stage } : l)));
    startTransition(() => {
      updateLeadStage(dragId, stage);
    });
    setDragId(null);
  }

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin">
      {STAGE_KEYS.map((stage) => {
        const stageLeads = items.filter((l) => l.stage === stage.key);
        const stageValue = stageLeads.reduce((s, l) => s + l.value, 0);
        return (
          <div
            key={stage.key}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => onDrop(stage.key)}
            className="w-72 shrink-0 flex flex-col"
          >
            <div className="flex items-center justify-between px-1 mb-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: stage.color }} />
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">{dict.statuses[stage.key]}</h3>
                <span className="text-xs text-[var(--text-muted)] bg-[var(--bg-subtle)] px-1.5 py-0.5 rounded-full">{stageLeads.length}</span>
              </div>
            </div>
            <p className="text-xs text-[var(--text-muted)] px-1 mb-2">{formatCurrency(stageValue)}</p>
            <div className="flex-1 space-y-2.5 min-h-[120px] rounded-xl bg-[var(--bg-subtle)]/60 p-2">
              {stageLeads.map((lead) => (
                <div
                  key={lead.id}
                  draggable
                  onDragStart={() => setDragId(lead.id)}
                  className={cn(
                    "bg-[var(--bg-card)] rounded-xl border border-[var(--border-default)] p-3.5 shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition",
                    dragId === lead.id && "opacity-50"
                  )}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <p className="text-sm font-medium text-[var(--text-primary)] leading-snug">{lead.title}</p>
                    <GripVertical className="w-3.5 h-3.5 text-[var(--text-faint)] shrink-0 mt-0.5" />
                  </div>
                  {lead.customer && (
                    <Link href={`/crm/customers/${lead.customer.id}`} className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] hover:text-[#2563EB] mb-1.5">
                      <Building2 className="w-3 h-3" /> {lead.customer.name}
                    </Link>
                  )}
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">{formatCurrency(lead.value, lead.currency)}</span>
                    {lead.owner && (
                      <span className="flex items-center gap-1 text-[10px] text-[var(--text-secondary)]">
                        <UserIcon className="w-3 h-3" /> {lead.owner.name.split(" ")[0]}
                      </span>
                    )}
                  </div>
                  {lead.expectedCloseDate && (
                    <p className="text-[10px] text-[var(--text-muted)] mt-1.5">{dict.leads.closeBy} {formatDate(lead.expectedCloseDate)}</p>
                  )}
                </div>
              ))}
              {stageLeads.length === 0 && <p className="text-xs text-[var(--text-faint)] text-center py-6">{dict.leads.dropHere}</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
