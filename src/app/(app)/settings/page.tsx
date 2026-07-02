import { getCurrentUser } from "@/lib/auth";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getTheme } from "@/lib/theme";
import { Card, CardHeader } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { ProfileForm } from "./ProfileForm";
import { PasswordForm } from "./PasswordForm";
import { LanguageSelect, ThemeSelect } from "./PreferencesRow";
import { Globe, Moon, Bell } from "lucide-react";

export default async function SettingsPage() {
  const [user, { dict, locale }, theme] = await Promise.all([getCurrentUser(), getDictionary(), getTheme()]);
  if (!user) return null;
  const t = dict.settings;

  return (
    <div className="space-y-5 animate-fade-in max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{t.title}</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-0.5">{t.subtitle}</p>
      </div>

      <Card className="p-6">
        <div className="flex items-center gap-4 mb-6">
          <Avatar name={user.name} color={user.avatarColor} size="lg" />
          <div>
            <p className="text-lg font-bold text-[var(--text-primary)]">{user.name}</p>
            <p className="text-sm text-[var(--text-secondary)]">{dict.roles[user.role]} · {user.department?.name || "—"}</p>
          </div>
        </div>
        <ProfileForm name={user.name} title={user.title} phone={user.phone} dict={dict} />
      </Card>

      <Card className="p-6">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">{t.changePassword}</h3>
        <PasswordForm dict={dict} />
      </Card>

      <Card>
        <CardHeader title={t.preferences} />
        <div className="px-5 py-4 space-y-1">
          <div className="flex items-center justify-between py-3 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-3">
              <Globe className="w-4 h-4 text-[var(--text-secondary)]" />
              <div>
                <p className="text-sm text-[var(--text-primary)] font-medium">{t.language}</p>
                <p className="text-xs text-[var(--text-muted)]">{t.languageDesc}</p>
              </div>
            </div>
            <LanguageSelect locale={locale} />
          </div>
          <div className="flex items-center justify-between py-3 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-3">
              <Moon className="w-4 h-4 text-[var(--text-secondary)]" />
              <div>
                <p className="text-sm text-[var(--text-primary)] font-medium">{t.theme}</p>
                <p className="text-xs text-[var(--text-muted)]">{t.themeDesc}</p>
              </div>
            </div>
            <ThemeSelect theme={theme} dict={dict} />
          </div>
          <div className="flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <Bell className="w-4 h-4 text-[var(--text-secondary)]" />
              <div>
                <p className="text-sm text-[var(--text-primary)] font-medium">{t.notifications}</p>
                <p className="text-xs text-[var(--text-muted)]">{t.notificationsDesc}</p>
              </div>
            </div>
            <span className="text-xs font-medium bg-green-50 text-[#22C55E] px-2.5 py-1 rounded-full">{t.enabled}</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
