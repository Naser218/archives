import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { getTheme } from "@/lib/theme";
import { prisma } from "@/lib/prisma";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [{ dict, locale }, theme, unreadMessages] = await Promise.all([
    getDictionary(),
    getTheme(),
    prisma.conversationParticipant.aggregate({
      _sum: { unreadCount: true },
      where: { userId: user.id },
    }),
  ]);

  return (
    <div className="flex min-h-screen bg-[var(--bg-page)]">
      <Sidebar dict={dict} />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          dict={dict}
          locale={locale}
          theme={theme}
          unreadMessages={unreadMessages._sum.unreadCount || 0}
          user={{
            name: user.name,
            email: user.email,
            role: user.role,
            avatarColor: user.avatarColor,
            title: user.title,
          }}
        />
        <main className="flex-1 p-4 md:p-6 max-w-[1600px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
