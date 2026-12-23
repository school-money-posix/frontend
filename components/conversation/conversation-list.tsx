"use client";

import Link from "next/link";
import { useState } from "react";
import { SearchInput } from "@/components/search-input";
import { Badge } from "@/components/ui/badge";
import { UserAvatar } from "@/components/user-avatar";
import { useSocket } from "@/hooks/use-socket";
import { matchesSearch, type MessagesVariant } from "@/lib/conversation";
import { formatRecentDate } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { DirectConversation, UnreadCount } from "@/types/conversation";

export function ConversationList({
  conversations,
  activeId,
  variant,
  onChanged,
}: {
  conversations: DirectConversation[];
  activeId: number | null;
  variant: MessagesVariant;
  onChanged: () => void;
}) {
  const [search, setSearch] = useState("");
  const visible = conversations.filter(({ otherParticipant: person }) =>
    matchesSearch(search, [
      `${person.firstName} ${person.lastName}`,
      person.className,
      person.school,
    ]),
  );

  return (
    <>
      <div className="border-b p-4">
        <SearchInput
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={`${variant.searchConversations}…`}
          aria-label={variant.searchConversations}
        />
      </div>
      {visible.length === 0 && (
        <p className="p-6 text-center text-sm text-muted-foreground">
          {conversations.length === 0
            ? "No conversations yet."
            : "No conversations match your search."}
        </p>
      )}
      <ul className="min-h-0 flex-1 overflow-y-auto">
        {visible.map((conversation) => (
          <ConversationItem
            key={conversation.id}
            conversation={conversation}
            href={`${variant.path}/${conversation.id}`}
            isActive={conversation.id === activeId}
            onChanged={onChanged}
          />
        ))}
      </ul>
    </>
  );
}

function ConversationItem({
  conversation,
  href,
  isActive,
  onChanged,
}: {
  conversation: DirectConversation;
  href: string;
  isActive: boolean;
  onChanged: () => void;
}) {
  const {
    id,
    otherParticipant: person,
    lastMessage,
    unreadCount,
  } = conversation;

  useSocket<UnreadCount>(`/conversations/${id}/unread-count/socket`, (data) => {
    if (data.unreadCount !== unreadCount) {
      onChanged();
    }
  });

  return (
    <li className="border-b">
      <Link
        href={href}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "flex items-center gap-3 px-4 py-3 hover:bg-muted/50",
          isActive && "bg-muted hover:bg-muted",
        )}
      >
        <UserAvatar person={person} size="lg" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="truncate font-medium">
              {person.firstName} {person.lastName}
            </span>
            {lastMessage && (
              <time
                dateTime={lastMessage.createdAt}
                className="shrink-0 text-xs text-muted-foreground tabular-nums"
              >
                {formatRecentDate(lastMessage.createdAt)}
              </time>
            )}
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm text-muted-foreground">
              {lastMessage?.body ?? "No messages yet"}
            </span>
            {unreadCount > 0 && (
              <Badge>
                {unreadCount}
                <span className="sr-only"> unread</span>
              </Badge>
            )}
          </div>
        </div>
      </Link>
    </li>
  );
}
