"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, Bell, MessageSquare, ChevronDown, LogOut, Settings, User as UserIcon } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { timeAgo, cn } from "@/lib/utils";
import type { RoleName } from "@prisma/client";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";
import type { Locale } from "@/lib/i18n/config";
import type { Theme } from "@/lib/theme";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeToggle } from "./ThemeToggle";

type Notification = {
  id: string;
  title: string;
  message: string | null;
  type: string;
  read: boolean;
  createdAt: string;
  customerId: string | null;
};

export function Topbar({
  user,
  dict,
  locale,
  theme,
  unreadMessages,
}: {
  user: { name: string; email: string; role: RoleName; avatarColor: string; title: string | null };
  dict: Dictionary;
  locale: Locale;
  theme: Theme;
  unreadMessages: number;
}) {
  const router = useRouter();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loaded, setLoaded] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const t = dict.topbar;

  useEffect(() => {
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((data) => {
        setNotifications(data.notifications || []);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  async function markAllRead() {
    await fetch("/api/notifications", { method: "PATCH" });
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="h-16 sticky top-0 z-30 bg-[var(--topbar-bg)] border-b border-[var(--border-default)] flex items-center gap-4 px-4 md:px-6">
      <div className="flex-1 max-w-md relative">
        <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
        <input
          placeholder={t.searchPlaceholder}
          className="w-full ps-10 pe-3 py-2 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-default)] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB] transition"
        />
      </div>

      <div className="flex items-center gap-1 md:gap-2 ms-auto">
        <LanguageSwitcher locale={locale} />
        <ThemeToggle theme={theme} />
        <Link
          href="/messages"
          className="hidden sm:flex w-9 h-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] transition relative"
          title={t.messages}
        >
          <MessageSquare className="w-[18px] h-[18px]" />
          {unreadMessages > 0 && (
            <span className="absolute top-1 end-1 w-4 h-4 rounded-full bg-[#EF4444] text-white text-[9px] font-bold flex items-center justify-center">
              {unreadMessages > 9 ? "9+" : unreadMessages}
            </span>
          )}
        </Link>

        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setNotifOpen((o) => !o)}
            className="w-9 h-9 flex items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] transition relative"
            title={t.notifications}
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute top-1 end-1 w-4 h-4 rounded-full bg-[#EF4444] text-white text-[9px] font-bold flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>
          {notifOpen && (
            <div className="absolute end-0 mt-2 w-96 max-h-[28rem] overflow-y-auto scrollbar-thin bg-[var(--bg-card)] rounded-xl border border-[var(--border-default)] shadow-lg animate-fade-in">
              <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-default)] sticky top-0 bg-[var(--bg-card)]">
                <p className="font-semibold text-sm text-[var(--text-primary)]">{t.notifications}</p>
                <button onClick={markAllRead} className="text-xs text-[#2563EB] font-medium hover:underline">
                  {t.markAllRead}
                </button>
              </div>
              {!loaded && <div className="p-6 text-center text-sm text-[var(--text-muted)]">{dict.common.loading}</div>}
              {loaded && notifications.length === 0 && (
                <div className="p-6 text-center text-sm text-[var(--text-muted)]">{t.noNotifications}</div>
              )}
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={cn(
                    "px-4 py-3 border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--bg-subtle)] transition",
                    !n.read && "bg-blue-50/50"
                  )}
                >
                  <div className="flex items-start gap-2">
                    <span className={cn("mt-1.5 w-1.5 h-1.5 rounded-full shrink-0", !n.read ? "bg-[#2563EB]" : "bg-transparent")} />
                    <div className="min-w-0">
                      <p className="text-sm text-[var(--text-primary)] font-medium leading-snug">{n.title}</p>
                      {n.message && <p className="text-xs text-[var(--text-secondary)] mt-0.5">{n.message}</p>}
                      <p className="text-[11px] text-[var(--text-muted)] mt-1">{timeAgo(n.createdAt)}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="w-px h-6 bg-[var(--border-default)] mx-1 hidden sm:block" />

        <div className="relative" ref={profileRef}>
          <button onClick={() => setProfileOpen((o) => !o)} className="flex items-center gap-2 ps-1 pe-2 py-1 rounded-lg hover:bg-[var(--bg-subtle)] transition">
            <Avatar name={user.name} color={user.avatarColor} size="sm" />
            <div className="hidden md:block text-start">
              <p className="text-sm font-medium text-[var(--text-primary)] leading-4">{user.name}</p>
              <p className="text-[11px] text-[var(--text-secondary)]">{dict.roles[user.role]}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-[var(--text-muted)] hidden md:block" />
          </button>
          {profileOpen && (
            <div className="absolute end-0 mt-2 w-56 bg-[var(--bg-card)] rounded-xl border border-[var(--border-default)] shadow-lg animate-fade-in overflow-hidden">
              <div className="px-4 py-3 border-b border-[var(--border-default)]">
                <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{user.name}</p>
                <p className="text-xs text-[var(--text-secondary)] truncate">{user.email}</p>
              </div>
              <Link href="/settings" className="flex items-center gap-2 px-4 py-2.5 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]">
                <UserIcon className="w-4 h-4" /> {t.myProfile}
              </Link>
              <Link href="/settings" className="flex items-center gap-2 px-4 py-2.5 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]">
                <Settings className="w-4 h-4" /> {t.settings}
              </Link>
              <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-[#EF4444] hover:bg-red-50 border-t border-[var(--border-default)]">
                <LogOut className="w-4 h-4" /> {t.logout}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
