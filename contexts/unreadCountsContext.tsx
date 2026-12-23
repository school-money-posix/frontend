"use client";

import { usePathname } from "next/navigation";
import { createContext, use, useCallback, useEffect, useState } from "react";
import { useRequest } from "@/hooks/use-request";
import type { DirectConversation } from "@/types/conversation";

type UnreadCountsContextValue = {
  unreadConversationCount: number;
  refresh: () => void;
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
  const [unreadConversationCount, setUnreadConversationCount] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const refresh = useCallback(() => setRefreshKey((key) => key + 1), []);

  useEffect(() => {
    request("GET", "/conversations")
      .then((res) => res.json())
      .then((data: { conversations: DirectConversation[] }) =>
        setUnreadConversationCount(
          data.conversations.filter(({ unreadCount }) => unreadCount > 0)
            .length,
        ),
      )
      .catch(() => {});
  }, [request, pathname, refreshKey]);

  return (
    <UnreadCountsContext value={{ unreadConversationCount, refresh }}>
      {children}
    </UnreadCountsContext>
  );
}

export const useUnreadCounts = () => use(UnreadCountsContext)!;
