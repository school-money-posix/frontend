import { useEffect, useState } from "react";
import { useRequest } from "@/hooks/use-request";
import { useSocket } from "@/hooks/use-socket";
import type { ClassConversation, UnreadCount } from "@/types/conversation";

type State =
  | { classId: number; status: "ready"; conversation: ClassConversation }
  | { classId: number; status: "error" };

export function useClassConversation(classId: number) {
  const request = useRequest();
  const [state, setState] = useState<State>();
  const current = state?.classId === classId ? state : undefined;

  useEffect(() => {
    let isCurrent = true;

    request("GET", `/classes/${classId}/conversation`)
      .then((res) => res.json())
      .then((conversation: ClassConversation) => {
        if (isCurrent) {
          setState({ classId, status: "ready", conversation });
        }
      })
      .catch(() => {
        if (isCurrent) {
          setState({ classId, status: "error" });
        }
      });
    return () => {
      isCurrent = false;
    };
  }, [request, classId]);

  useSocket<UnreadCount>(
    current?.status === "ready"
      ? `/classes/${classId}/conversation/unread-count/socket`
      : null,
    ({ unreadCount }) => {
      setState((state) =>
        state?.status === "ready" && state.classId === classId
          ? { ...state, conversation: { ...state.conversation, unreadCount } }
          : state,
      );
    },
  );

  return current;
}
