"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Globe, Check } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";

const OPTIONS: { value: Locale; label: string }[] = [
  { value: "en", label: "English" },
  { value: "ar", label: "العربية" },
];

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function selectLocale(next: Locale) {
    if (next === locale) {
      setOpen(false);
      return;
    }
    setPending(true);
    await fetch("/api/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale: next }),
    });
    setOpen(false);
    setPending(false);
    router.refresh();
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={pending}
        className="hidden sm:flex w-9 h-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] transition disabled:opacity-60"
        title="Language"
      >
        <Globe className="w-[18px] h-[18px]" />
      </button>
      {open && (
        <div className="absolute end-0 mt-2 w-40 bg-[var(--bg-card)] rounded-xl border border-[var(--border-default)] shadow-lg animate-fade-in overflow-hidden z-40">
          {OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => selectLocale(opt.value)}
              className="w-full flex items-center justify-between gap-2 px-3.5 py-2.5 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition"
            >
              {opt.label}
              {opt.value === locale && <Check className="w-4 h-4 text-[#2563EB]" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
