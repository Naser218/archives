import { ShieldAlert } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { isAdmin } from "@/lib/roles";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { Card, CardHeader } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { NewUserButton } from "./NewUserButton";
import { NewDepartmentButton } from "./NewDepartmentButton";
import { RoleSelect, ActiveToggle } from "./UserControls";

export default async function AdminPage() {
  const [currentUser, { dict }] = await Promise.all([getCurrentUser(), getDictionary()]);
  const t = dict.admin;

  if (!currentUser || !isAdmin(currentUser.role)) {
    return (
      <Card className="p-10 flex flex-col items-center text-center gap-3 max-w-lg mx-auto mt-10">
        <ShieldAlert className="w-10 h-10 text-[#F59E0B]" />
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">{t.restricted}</h2>
        <p className="text-sm text-[var(--text-secondary)]">{t.restrictedMessage}</p>
      </Card>
    );
  }

  const [users, departments] = await Promise.all([
    prisma.user.findMany({ include: { department: true }, orderBy: { createdAt: "asc" } }),
    prisma.department.findMany({ include: { _count: { select: { users: true, documents: true } } }, orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">{t.title}</h1>
        <p className="text-sm text-[var(--text-secondary)] mt-0.5">{t.subtitle}</p>
      </div>

      <Card>
        <div className="flex items-center justify-between px-5 pt-5 pb-1">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">{t.users}</h3>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">{users.length} {t.accounts}</p>
          </div>
          <NewUserButton departments={departments} dict={dict} />
        </div>
        <div className="overflow-x-auto mt-3">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--border-default)] text-start text-xs text-[var(--text-secondary)] uppercase tracking-wide">
                <th className="px-5 py-3 font-medium text-start">{t.colUser}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colDepartment}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colRole}</th>
                <th className="px-5 py-3 font-medium text-start">{t.colStatus}</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-[var(--border-subtle)] last:border-0 hover:bg-[var(--bg-subtle)] transition">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={u.name} color={u.avatarColor} size="sm" />
                      <div>
                        <p className="font-medium text-[var(--text-primary)]">{u.name}</p>
                        <p className="text-xs text-[var(--text-muted)]">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-[var(--text-primary)]">{u.department?.name || "—"}</td>
                  <td className="px-5 py-3">
                    {u.id === currentUser.id ? (
                      <span className="text-xs text-[var(--text-secondary)]">{dict.roles[u.role]} ({t.you})</span>
                    ) : (
                      <RoleSelect userId={u.id} role={u.role} dict={dict} />
                    )}
                  </td>
                  <td className="px-5 py-3">
                    {u.id === currentUser.id ? (
                      <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-green-50 text-[#22C55E]">{dict.common.active}</span>
                    ) : (
                      <ActiveToggle userId={u.id} active={u.active} dict={dict} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <CardHeader title={t.departments} subtitle={`${departments.length} ${t.departmentsCount}`} action={<NewDepartmentButton dict={dict} />} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 px-5 py-5">
          {departments.map((d) => (
            <div key={d.id} className="p-4 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)]">
              <p className="font-medium text-[var(--text-primary)]">{d.name}</p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">{d._count.users} {t.users_} · {d._count.documents} {t.documents_}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
