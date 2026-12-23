import { useCallback, useEffect, useState } from "react";
import { useUnreadMessages } from "@/contexts/unreadMessagesContext";
import { useRequest } from "@/hooks/use-request";
import { useSocket } from "@/hooks/use-socket";
import { mergeMessages } from "@/lib/conversation";
import type { Message } from "@/types/conversation";

const PAGE_SIZE = 50;

type State =
  | { path: string; status: "ready"; messages: Message[]; hasMore: boolean }
  | { path: string; status: "not-found" | "error" };

export function useMessages(path: string) {
  const request = useRequest();
  const { refresh: refreshUnread } = useUnreadMessages();
  const [state, setState] = useState<State>();
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const current = state?.path === path ? state : undefined;
  const messages = current?.status === "ready" ? current.messages : [];

  const fetchMessages = useCallback(
    async (query = "") => {
      const res = await request("GET", `${path}/messages${query}`);
      const data: { messages: Message[] } = await res.json();
      return data.messages;
    },
    [request, path],
  );

  const markRead = useCallback(() => {
    request("POST", `${path}/read`)
      .then(refreshUnread)
      .catch(() => {});
  }, [request, path, refreshUnread]);

  const addMessages = useCallback(
    (incoming: Message[], hasMore?: boolean) => {
      setState((state) =>
        state?.path === path && state.status === "ready"
          ? {
              ...state,
              messages: mergeMessages(state.messages, incoming),
              hasMore: hasMore ?? state.hasMore,
            }
          : state,
      );
    },
    [path],
  );

  useEffect(() => {
    let isCurrent = true;

    fetchMessages()
      .then((messages) => {
        if (isCurrent) {
          const hasMore = messages.length === PAGE_SIZE;
          setState({ path, status: "ready", messages, hasMore });
          markRead();
        }
      })
      .catch((error) => {
        if (isCurrent) {
          const isMissing = error instanceof Response && error.status === 404;
          setState({ path, status: isMissing ? "not-found" : "error" });
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [fetchMessages, markRead, path]);

  const lastId = messages.at(-1)?.id;

  useSocket<Message>(
    current?.status === "ready" ? `${path}/messages/socket` : null,
    (message) => {
      addMessages([message]);
      if (!message.mine) {
        markRead();
      }
    },
    () => {
      fetchMessages(lastId ? `?after=${lastId}` : "")
        .then((missed) => addMessages(missed))
        .catch(() => {});
    },
  );

  const loadOlder = async () => {
    if (current?.status !== "ready" || !current.hasMore || isLoadingOlder) {
      return;
    }
    setIsLoadingOlder(true);
    try {
      const older = await fetchMessages(`?before=${messages[0].id}`);
      addMessages(older, older.length === PAGE_SIZE);
    } catch {
      addMessages([], false);
    } finally {
      setIsLoadingOlder(false);
    }
  };

  const send = async (body: string) => {
    const res = await request("POST", `${path}/messages`, { body });
    const message: Message = await res.json();
    addMessages([message]);
  };

  return { state: current, isLoadingOlder, loadOlder, send };
}
