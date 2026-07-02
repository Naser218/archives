"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Building2, Lock, Mail, ShieldCheck, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import type { Dictionary } from "@/lib/i18n/dictionaries/en";

const DEMO_ACCOUNTS = [
  { label: "Super Admin", email: "admin@nexuscrm.com" },
  { label: "General Manager", email: "gm@nexuscrm.com" },
  { label: "Sales Manager", email: "sales.manager@nexuscrm.com" },
  { label: "Sales Employee", email: "sara@nexuscrm.com" },
  { label: "Legal", email: "legal@nexuscrm.com" },
  { label: "Archive Officer", email: "archive@nexuscrm.com" },
];

function LoginFormInner({ dict }: { dict: Dictionary }) {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("admin@nexuscrm.com");
  const [password, setPassword] = useState("password123");
  const [loading, setLoading] = useState(false);
  const t = dict.login;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || t.loginFailed);
        setLoading(false);
        return;
      }
      toast.success(t.welcomeBack);
      router.push(params.get("next") || "/dashboard");
      router.refresh();
    } catch {
      toast.error(t.somethingWrong);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full flex bg-[var(--bg-subtle)]">
      {/* Left brand panel */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-[#0F172A] text-white flex-col justify-between p-12 overflow-hidden">
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: "radial-gradient(circle at 20% 20%, #2563EB 0%, transparent 40%), radial-gradient(circle at 80% 80%, #06B6D4 0%, transparent 40%)"
        }} />
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#2563EB] flex items-center justify-center">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">Nexus CRM</span>
        </div>
        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl font-bold leading-tight mb-4 whitespace-pre-line">{t.heroTitle}</h1>
          <p className="text-slate-300 text-base leading-relaxed">{t.heroSubtitle}</p>
        </div>
        <div className="relative z-10 flex items-center gap-2 text-sm text-slate-400">
          <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
          {t.heroFooter}
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl bg-[#2563EB] flex items-center justify-center">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-[var(--text-primary)]">Nexus CRM</span>
          </div>

          <div className="card p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-1">{t.signIn}</h2>
            <p className="text-sm text-[var(--text-secondary)] mb-6">{t.subtitle}</p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">{t.email}</label>
                <div className="relative">
                  <Mail className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full ps-10 pe-3 py-2.5 rounded-lg border border-[var(--border-default)] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB] transition"
                    placeholder="you@company.com"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-[var(--text-primary)] mb-1.5">{t.password}</label>
                <div className="relative">
                  <Lock className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full ps-10 pe-3 py-2.5 rounded-lg border border-[var(--border-default)] text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB] transition"
                    placeholder="••••••••"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium py-2.5 rounded-lg transition disabled:opacity-60"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {t.signIn}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-[var(--border-default)]">
              <p className="text-xs font-medium text-[var(--text-secondary)] mb-2.5 uppercase tracking-wide">{t.demoAccounts}</p>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword("password123");
                    }}
                    className="text-xs text-start px-2.5 py-2 rounded-lg border border-[var(--border-default)] hover:border-[#2563EB] hover:bg-[#2563EB]/5 text-[var(--text-primary)] transition"
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LoginForm({ dict }: { dict: Dictionary }) {
  return (
    <Suspense>
      <LoginFormInner dict={dict} />
    </Suspense>
  );
}
