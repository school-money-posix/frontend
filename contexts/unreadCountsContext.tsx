"use client";

import { usePathname } from "next/navigation";
import { createContext, use, useCallback, useEffect, useState } from "react";
import { useRequest } from "@/hooks/use-request";
import { useSocket } from "@/hooks/use-socket";
import type { DirectConversation, UnreadCount } from "@/types/conversation";

type UnreadCountsContextValue = {
  unreadCounts: Map<number, number>;
  unreadConversationCount: number;
};

const UnreadCountsContext = createContext<UnreadCountsContextValue | null>(
  null,
);

export function UnreadCountsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const request = useRequest();
  const pathname = usePathname();
  const [conversationIds, setConversationIds] = useState<number[]>([]);
  const [unreadCounts, setUnreadCounts] = useState(new Map<number, number>());

  useEffect(() => {
    request("GET", "/conversations")
      .then((res) => res.json())
      .then((data: { conversations: DirectConversation[] }) =>
        setConversationIds(data.conversations.map(({ id }) => id)),
      )
      .catch(() => {});
  }, [request, pathname]);

  const setUnreadCount = useCallback(
    (conversationId: number, unreadCount: number) => {
      setUnreadCounts((counts) =>
        new Map(counts).set(conversationId, unreadCount),
      );
    },
    [],
  );

  const unreadConversationCount = conversationIds.filter(
    (id) => (unreadCounts.get(id) ?? 0) > 0,
  ).length;

  return (
    <UnreadCountsContext value={{ unreadCounts, unreadConversationCount }}>
      {conversationIds.map((id) => (
        <UnreadCountSocket
          key={id}
          conversationId={id}
          onUnreadCount={setUnreadCount}
        />
      ))}
      {children}
    </UnreadCountsContext>
  );
}

function UnreadCountSocket({
  conversationId,
  onUnreadCount,
}: {
  conversationId: number;
  onUnreadCount: (conversationId: number, unreadCount: number) => void;
}) {
  useSocket<UnreadCount>(
    `/conversations/${conversationId}/unread-count/socket`,
    ({ unreadCount }) => onUnreadCount(conversationId, unreadCount),
  );
  return null;
}

export const useUnreadCounts = () => use(UnreadCountsContext)!;
