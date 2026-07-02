import Link from "next/link";
import { ChevronLeft, ChevronRight, Clock, MapPin } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { Card } from "@/components/ui/Card";
import { NewMeetingButton } from "./NewMeetingButton";
import { cn } from "@/lib/utils";

function toKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const [params, { dict, locale }] = await Promise.all([searchParams, getDictionary()]);
  const t = dict.calendar;
  const intlLocale = locale === "ar" ? "ar" : "en-US";
  const now = new Date();
  const [year, month] = (params.month || `${now.getFullYear()}-${now.getMonth() + 1}`).split("-").map(Number);
  const monthIndex = month - 1;

  const firstOfMonth = new Date(year, monthIndex, 1);
  const gridStart = new Date(firstOfMonth);
  gridStart.setDate(gridStart.getDate() - gridStart.getDay());
  const gridEnd = new Date(gridStart);
  gridEnd.setDate(gridEnd.getDate() + 42);

  const [meetings, customers] = await Promise.all([
    prisma.meeting.findMany({
      where: { startTime: { gte: gridStart, lt: gridEnd } },
      include: { customer: true, organizer: true },
      orderBy: { startTime: "asc" },
    }),
    prisma.customer.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  const meetingsByDay = new Map<string, typeof meetings>();
  for (const m of meetings) {
    const key = toKey(new Date(m.startTime));
    meetingsByDay.set(key, [...(meetingsByDay.get(key) || []), m]);
  }

  const days: Date[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart);
    d.setDate(d.getDate() + i);
    days.push(d);
  }

  const weekdayLabels = days.slice(0, 7).map((d) => new Intl.DateTimeFormat(intlLocale, { weekday: "short" }).format(d));

  const prevMonth = new Date(year, monthIndex - 1, 1);
  const nextMonth = new Date(year, monthIndex + 1, 1);
  const monthLabel = firstOfMonth.toLocaleDateString(intlLocale, { month: "long", year: "numeric" });
  const todayKey = toKey(now);

  const upcomingMeetings = await prisma.meeting.findMany({
    where: { startTime: { gte: now } },
    include: { customer: true },
    orderBy: { startTime: "asc" },
    take: 8,
  });

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">{t.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">{t.subtitle}</p>
        </div>
        <NewMeetingButton customers={customers} dict={dict} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
        <Card className="xl:col-span-3 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">{monthLabel}</h2>
            <div className="flex gap-2">
              <Link href={`/calendar?month=${prevMonth.getFullYear()}-${prevMonth.getMonth() + 1}`} className="w-8 h-8 flex items-center justify-center rounded-lg border border-[var(--border-default)] hover:bg-[var(--bg-subtle)]">
                <ChevronLeft className="w-4 h-4 text-[var(--text-secondary)] rtl:rotate-180" />
              </Link>
              <Link href={`/calendar?month=${nextMonth.getFullYear()}-${nextMonth.getMonth() + 1}`} className="w-8 h-8 flex items-center justify-center rounded-lg border border-[var(--border-default)] hover:bg-[var(--bg-subtle)]">
                <ChevronRight className="w-4 h-4 text-[var(--text-secondary)] rtl:rotate-180" />
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-7 gap-px bg-[var(--border-default)] rounded-xl overflow-hidden border border-[var(--border-default)]">
            {weekdayLabels.map((d, i) => (
              <div key={i} className="bg-[var(--bg-subtle)] text-center text-[11px] font-semibold text-[var(--text-secondary)] py-2">{d}</div>
            ))}
            {days.map((d) => {
              const key = toKey(d);
              const dayMeetings = meetingsByDay.get(key) || [];
              const inMonth = d.getMonth() === monthIndex;
              return (
                <div key={key} className={cn("bg-[var(--bg-card)] min-h-[92px] p-1.5", !inMonth && "bg-[var(--bg-subtle)]")}>
                  <span className={cn(
                    "inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium",
                    key === todayKey ? "bg-[#2563EB] text-white" : inMonth ? "text-[var(--text-primary)]" : "text-[var(--text-faint)]"
                  )}>
                    {d.getDate()}
                  </span>
                  <div className="mt-1 space-y-1">
                    {dayMeetings.slice(0, 2).map((m) => (
                      <div key={m.id} className="text-[10px] leading-tight px-1.5 py-1 rounded-md bg-blue-50 text-[#1D4ED8] truncate" title={m.title}>
                        {new Date(m.startTime).toLocaleTimeString(intlLocale, { hour: "numeric", minute: "2-digit" })} {m.title}
                      </div>
                    ))}
                    {dayMeetings.length > 2 && <p className="text-[10px] text-[var(--text-muted)] px-1">+{dayMeetings.length - 2}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">{t.upcoming}</h3>
          <div className="space-y-4">
            {upcomingMeetings.map((m) => (
              <div key={m.id} className="border-s-2 border-[#2563EB] ps-3">
                <p className="text-sm font-medium text-[var(--text-primary)]">{m.title}</p>
                <p className="text-xs text-[var(--text-secondary)] flex items-center gap-1 mt-0.5">
                  <Clock className="w-3 h-3" /> {new Date(m.startTime).toLocaleString(intlLocale, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
                </p>
                {m.location && <p className="text-xs text-[var(--text-muted)] flex items-center gap-1 mt-0.5"><MapPin className="w-3 h-3" /> {m.location}</p>}
                {m.customer && <p className="text-xs text-[#2563EB] mt-0.5">{m.customer.name}</p>}
              </div>
            ))}
            {upcomingMeetings.length === 0 && <p className="text-sm text-[var(--text-muted)] text-center py-4">{t.noUpcoming}</p>}
          </div>
        </Card>
      </div>
    </div>
  );
}
