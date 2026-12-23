import { useCallback, useRef, useState } from "react";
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
  const bufferedMessages = useRef<Message[] | null>(null);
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

  const fetchMessagesAfter = async (messageId: number): Promise<Message[]> => {
    const page = await fetchMessages(`?after=${messageId}`);
    if (page.length < PAGE_SIZE) {
      return page;
    }
    const nextPages = await fetchMessagesAfter(page[page.length - 1].id);
    return [...page, ...nextPages];
  };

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

  const syncMessages = async () => {
    const lastId = messages.at(-1)?.id;
    const buffer: Message[] = [];
    bufferedMessages.current = buffer;
    try {
      const fetched = lastId
        ? await fetchMessagesAfter(lastId)
        : await fetchMessages();
      const received = [...fetched, ...buffer];
      setState((state) => {
        const shown =
          state?.path === path && state.status === "ready" ? state : undefined;
        const hasMore =
          lastId && shown ? shown.hasMore : fetched.length === PAGE_SIZE;
        return {
          path,
          status: "ready",
          messages: mergeMessages(shown?.messages ?? [], received),
          hasMore,
        };
      });
      if (!lastId || received.some((message) => !message.mine)) {
        markRead();
      }
    } catch (error) {
      const isMissing = error instanceof Response && error.status === 404;
      setState({ path, status: isMissing ? "not-found" : "error" });
    } finally {
      if (bufferedMessages.current === buffer) {
        bufferedMessages.current = null;
      }
    }
  };

  useSocket<Message>(
    `${path}/messages/socket`,
    (message) => {
      if (bufferedMessages.current) {
        bufferedMessages.current.push(message);
        return;
      }
      addMessages([message]);
      if (!message.mine) {
        markRead();
      }
    },
    syncMessages,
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
