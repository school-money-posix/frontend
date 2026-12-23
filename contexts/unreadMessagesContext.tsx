"use client";

import { usePathname } from "next/navigation";
import { createContext, use, useCallback, useEffect, useState } from "react";
import { useRequest } from "@/hooks/use-request";
import type { DirectConversation } from "@/types/conversation";

type UnreadMessagesContextValue = {
  unreadCount: number;
  refresh: () => void;
};

const UnreadMessagesContext = createContext<UnreadMessagesContextValue | null>(
  null,
);

export function UnreadMessagesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const request = useRequest();
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = useCallback(() => setRefreshKey((key) => key + 1), []);

  useEffect(() => {
    request("GET", "/conversations")
      .then((res) => res.json())
      .then((data: { conversations: DirectConversation[] }) =>
        setUnreadCount(
          data.conversations.reduce(
            (sum, conversation) => sum + conversation.unreadCount,
            0,
          ),
        ),
      )
      .catch(() => {});
  }, [request, pathname, refreshKey]);

  return (
    <UnreadMessagesContext value={{ unreadCount, refresh }}>
      {children}
    </UnreadMessagesContext>
  );
}

export const useUnreadMessages = () => use(UnreadMessagesContext)!;
