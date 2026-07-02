"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export type TabDef = {
  id: string;
  label: string;
  icon: React.ReactNode;
  count?: number;
  content: React.ReactNode;
};

export function CustomerTabs({ tabs }: { tabs: TabDef[] }) {
  const [active, setActive] = useState(tabs[0]?.id);
  const activeTab = tabs.find((t) => t.id === active) || tabs[0];

  return (
    <div>
      <div className="border-b border-[var(--border-default)] mb-5 overflow-x-auto scrollbar-thin">
        <div className="flex gap-1 min-w-max">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab?.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActive(tab.id)}
                className={cn(
                  "flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium border-b-2 transition whitespace-nowrap",
                  isActive
                    ? "border-[#2563EB] text-[#2563EB]"
                    : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                {tab.icon}
                {tab.label}
                {typeof tab.count === "number" && (
                  <span
                    className={cn(
                      "text-[10px] font-bold px-1.5 py-0.5 rounded-full",
                      isActive ? "bg-[#2563EB] text-white" : "bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                    )}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <div className="animate-fade-in">{activeTab?.content}</div>
    </div>
  );
}
