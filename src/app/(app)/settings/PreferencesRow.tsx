"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/i18n/config";
import type { Theme } from "@/lib/theme";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

export function LanguageSelect({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  async function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value;
    await fetch("/api/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale: next }),
    });
    startTransition(() => router.refresh());
  }

  return (
    <select defaultValue={locale} onChange={onChange} className="text-sm border border-[var(--border-default)] rounded-lg px-3 py-1.5 bg-[var(--bg-card)] text-[var(--text-primary)]">
      <option value="en">English</option>
      <option value="ar">العربية</option>
    </select>
  );
}

export function ThemeSelect({ theme, dict }: { theme: Theme; dict: Dictionary }) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  async function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value;
    document.documentElement.dataset.theme = next;
    await fetch("/api/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ theme: next }),
    });
    startTransition(() => router.refresh());
  }

  return (
    <select defaultValue={theme} onChange={onChange} className="text-sm border border-[var(--border-default)] rounded-lg px-3 py-1.5 bg-[var(--bg-card)] text-[var(--text-primary)]">
      <option value="light">{dict.settings.light}</option>
      <option value="dark">{dict.settings.dark}</option>
    </select>
  );
}
