import { useCallback, useEffect, useState } from "react";
import { useRequest } from "@/hooks/use-request";
import type { DirectConversation } from "@/types/conversation";

export type ConversationsState =
  | { status: "ready"; conversations: DirectConversation[] }
  | { status: "error" };

export function useConversations(activeId: number | null) {
  const request = useRequest();
  const [state, setState] = useState<ConversationsState>();
  const [refreshKey, setRefreshKey] = useState(0);
  const reload = useCallback(() => setRefreshKey((key) => key + 1), []);

  useEffect(() => {
    let isCurrent = true;

    request("GET", "/conversations")
      .then((res) => res.json())
      .then((data: { conversations: DirectConversation[] }) => {
        if (isCurrent) {
          setState({ status: "ready", conversations: data.conversations });
        }
      })
      .catch(() => {
        if (isCurrent) {
          setState((state) =>
            state?.status === "ready" ? state : { status: "error" },
          );
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [request, activeId, refreshKey]);

  const addConversation = useCallback((conversation: DirectConversation) => {
    setState((state) =>
      state?.status === "ready" &&
      !state.conversations.some(({ id }) => id === conversation.id)
        ? {
            status: "ready",
            conversations: [conversation, ...state.conversations],
          }
        : state,
    );
  }, []);

  return { state, reload, addConversation };
}
