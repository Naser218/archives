"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Contact,
  Target,
  TrendingUp,
  FileText,
  FileSignature,
  Mail,
  CheckSquare,
  Calendar,
  BarChart3,
  ShieldCheck,
  Settings,
  ChevronDown,
  Building2,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

type NavItem = {
  key: string;
  label: string;
  href?: string;
  icon: React.ElementType;
  children?: { key: string; label: string; href: string; icon: React.ElementType }[];
};

function buildNav(t: Dictionary["nav"]): NavItem[] {
  return [
    { key: "dashboard", label: t.dashboard, href: "/dashboard", icon: LayoutDashboard },
    {
      key: "crm",
      label: t.crm,
      icon: Users,
      children: [
        { key: "customers", label: t.customers, href: "/crm/customers", icon: Building2 },
        { key: "contacts", label: t.contacts, href: "/crm/contacts", icon: Contact },
        { key: "leads", label: t.leads, href: "/crm/leads", icon: Target },
        { key: "sales", label: t.sales, href: "/crm/sales", icon: TrendingUp },
      ],
    },
    { key: "documents", label: t.documents, href: "/documents", icon: FileText },
    { key: "contracts", label: t.contracts, href: "/contracts", icon: FileSignature },
    { key: "correspondence", label: t.correspondence, href: "/correspondence", icon: Mail },
    { key: "tasks", label: t.tasks, href: "/tasks", icon: CheckSquare },
    { key: "calendar", label: t.calendar, href: "/calendar", icon: Calendar },
    { key: "reports", label: t.reports, href: "/reports", icon: BarChart3 },
    { key: "administration", label: t.administration, href: "/admin", icon: ShieldCheck },
    { key: "settings", label: t.settings, href: "/settings", icon: Settings },
  ];
}

export function Sidebar({ dict }: { dict: Dictionary }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ crm: true });
  const nav = buildNav(dict.nav);

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col shrink-0 bg-[#0F172A] text-slate-300 h-screen sticky top-0 transition-all duration-200",
        collapsed ? "w-[76px]" : "w-64"
      )}
    >
      <div className="flex items-center gap-2.5 px-4 h-16 shrink-0 border-b border-white/10">
        <div className="w-9 h-9 rounded-lg bg-[#2563EB] flex items-center justify-center shrink-0">
          <Building2 className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-white font-bold text-sm leading-4 truncate">Nexus CRM</p>
            <p className="text-[10px] text-slate-400 truncate">{dict.nav.edition}</p>
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-4 space-y-1">
        {nav.map((item) => {
          if (item.children) {
            const isOpen = openGroups[item.key] ?? false;
            const childActive = item.children.some((c) => pathname.startsWith(c.href));
            return (
              <div key={item.key}>
                <button
                  onClick={() => setOpenGroups((s) => ({ ...s, [item.key]: !isOpen }))}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    childActive ? "bg-white/5 text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"
                  )}
                >
                  <item.icon className="w-[18px] h-[18px] shrink-0" />
                  {!collapsed && (
                    <>
                      <span className="flex-1 text-start">{item.label}</span>
                      <ChevronDown className={cn("w-4 h-4 transition-transform", isOpen && "rotate-180")} />
                    </>
                  )}
                </button>
                {!collapsed && isOpen && (
                  <div className="mt-1 ms-4 ps-4 border-s border-white/10 space-y-0.5">
                    {item.children.map((child) => {
                      const active = pathname.startsWith(child.href);
                      return (
                        <Link
                          key={child.href}
                          href={child.href}
                          className={cn(
                            "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors",
                            active ? "bg-[#2563EB] text-white font-medium" : "text-slate-400 hover:bg-white/5 hover:text-white"
                          )}
                        >
                          <child.icon className="w-4 h-4 shrink-0" />
                          {child.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          const active = item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href!);
          return (
            <Link
              key={item.href}
              href={item.href!}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                active ? "bg-[#2563EB] text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"
              )}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className="w-[18px] h-[18px] shrink-0" />
              {!collapsed && item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10">
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-slate-400 hover:bg-white/5 hover:text-white text-xs"
        >
          {collapsed ? (
            <ChevronsRight className="w-4 h-4 rtl:rotate-180" />
          ) : (
            <>
              <ChevronsLeft className="w-4 h-4 rtl:rotate-180" /> {dict.nav.collapse}
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
