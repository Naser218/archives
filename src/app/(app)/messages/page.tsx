import { MessageSquare } from "lucide-react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { getDictionary } from "@/lib/i18n/getDictionary";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { cn, timeAgo } from "@/lib/utils";
import { NewConversationButton } from "./NewConversationButton";
import { MessageThread } from "./MessageThread";

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ c?: string }>;
}) {
  const [user, { dict }, params] = await Promise.all([getCurrentUser(), getDictionary(), searchParams]);
  if (!user) return null;

  const [conversations, allUsers] = await Promise.all([
    prisma.conversation.findMany({
      where: { participants: { some: { userId: user.id } } },
      include: {
        participants: { include: { user: true } },
        messages: { orderBy: { createdAt: "desc" }, take: 1 },
      },
      orderBy: { messages: { _count: "desc" } },
    }),
    prisma.user.findMany({ where: { id: { not: user.id } }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  const enriched = conversations
    .map((c) => {
      const other = c.participants.find((p) => p.userId !== user.id)?.user;
      const mine = c.participants.find((p) => p.userId === user.id);
      return {
        id: c.id,
        other,
        lastMessage: c.messages[0] || null,
        unreadCount: mine?.unreadCount || 0,
      };
    })
    .sort((a, b) => {
      const aTime = a.lastMessage ? new Date(a.lastMessage.createdAt).getTime() : 0;
      const bTime = b.lastMessage ? new Date(b.lastMessage.createdAt).getTime() : 0;
      return bTime - aTime;
    });

  const selectedId = params.c || enriched[0]?.id;
  const selectedMessages = selectedId
    ? await prisma.message.findMany({
        where: { conversationId: selectedId },
        include: { sender: true },
        orderBy: { createdAt: "asc" },
      })
    : [];

  return (
    <div className="space-y-5 animate-fade-in h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">{dict.messages.title}</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">{dict.messages.subtitle}</p>
        </div>
        <NewConversationButton users={allUsers} dict={dict} />
      </div>

      <Card className="flex-1 flex overflow-hidden">
        <div className="w-full sm:w-80 shrink-0 border-e border-[var(--border-default)] flex flex-col">
          <div className="overflow-y-auto scrollbar-thin flex-1">
            {enriched.length === 0 && (
              <p className="text-sm text-[var(--text-muted)] text-center py-10 px-4">{dict.messages.noConversations}</p>
            )}
            {enriched.map((c) => (
              <Link
                key={c.id}
                href={`/messages?c=${c.id}`}
                className={cn(
                  "flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] transition",
                  selectedId === c.id && "bg-[var(--bg-subtle)]"
                )}
              >
                <Avatar name={c.other?.name || "?"} color={c.other?.avatarColor || "#94A3B8"} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-[var(--text-primary)] truncate">{c.other?.name}</p>
                    {c.lastMessage && <span className="text-[10px] text-[var(--text-muted)] shrink-0">{timeAgo(c.lastMessage.createdAt)}</span>}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-[var(--text-secondary)] truncate">{c.lastMessage?.body || "—"}</p>
                    {c.unreadCount > 0 && (
                      <span className="text-[10px] font-bold bg-[#2563EB] text-white rounded-full w-4 h-4 flex items-center justify-center shrink-0">
                        {c.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="hidden sm:flex flex-1 flex-col min-w-0">
          {selectedId ? (
            <MessageThread
              key={selectedId}
              conversationId={selectedId}
              initialMessages={JSON.parse(JSON.stringify(selectedMessages))}
              currentUserId={user.id}
              dict={dict}
            />
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 text-[var(--text-muted)]">
              <MessageSquare className="w-10 h-10 text-[var(--text-faint)]" />
              <p className="text-sm">{dict.messages.noConversationSelected}</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
