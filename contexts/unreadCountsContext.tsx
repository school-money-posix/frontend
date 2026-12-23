"use client";

import { usePathname } from "next/navigation";
import { createContext, use, useCallback, useEffect, useState } from "react";
import { useRequest } from "@/hooks/use-request";
import type { DirectConversation } from "@/types/conversation";

type UnreadCountsContextValue = {
  unreadCount: number;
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
    <UnreadCountsContext value={{ unreadCount, refresh }}>
      {children}
    </UnreadCountsContext>
  );
}

export const useUnreadCounts = () => use(UnreadCountsContext)!;
