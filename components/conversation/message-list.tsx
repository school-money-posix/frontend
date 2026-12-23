"use client";

import { Fragment, useLayoutEffect, useRef } from "react";
import { UserAvatar } from "@/components/user-avatar";
import { formatDay, formatTime, getIsoDate } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { Message } from "@/types/conversation";

const LOAD_OLDER_OFFSET = 80;
const STICK_TO_BOTTOM_OFFSET = 120;

type ScrollSnapshot = {
  firstId?: number;
  lastId?: number;
  scrollHeight: number;
  isAtBottom: boolean;
};

export function MessageList({
  messages,
  isLoadingOlder,
  onLoadOlder,
}: {
  messages: Message[];
  isLoadingOlder: boolean;
  onLoadOlder: () => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const snapshot = useRef<ScrollSnapshot>({
    scrollHeight: 0,
    isAtBottom: true,
  });

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) {
      return;
    }
    const previous = snapshot.current;
    const first = messages.at(0);
    const last = messages.at(-1);

    if (first && previous.firstId && first.id < previous.firstId) {
      list.scrollTop += list.scrollHeight - previous.scrollHeight;
    } else if (
      last &&
      last.id !== previous.lastId &&
      (last.mine || previous.isAtBottom)
    ) {
      list.scrollTop = list.scrollHeight;
    }
    snapshot.current = {
      firstId: first?.id,
      lastId: last?.id,
      scrollHeight: list.scrollHeight,
      isAtBottom: isAtBottom(list),
    };
  }, [messages]);

  const handleScroll = () => {
    const list = listRef.current!;
    snapshot.current.isAtBottom = isAtBottom(list);
    if (list.scrollTop < LOAD_OLDER_OFFSET) {
      onLoadOlder();
    }
  };

  return (
    <div
      ref={listRef}
      onScroll={handleScroll}
      className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6"
    >
      {isLoadingOlder && (
        <p role="status" className="text-center text-xs text-muted-foreground">
          Loading earlier messages…
        </p>
      )}
      {messages.length === 0 && (
        <p className="m-auto text-sm text-muted-foreground">
          No messages yet. Write the first one.
        </p>
      )}
      {messages.map((message, index) => {
        const day = getIsoDate(message.createdAt);
        const isNewDay =
          index === 0 || getIsoDate(messages[index - 1].createdAt) !== day;

        return (
          <Fragment key={message.id}>
            {isNewDay && (
              <p className="py-2 text-center text-xs text-muted-foreground">
                {formatDay(message.createdAt)}
              </p>
            )}
            <MessageItem message={message} />
          </Fragment>
        );
      })}
    </div>
  );
}

function MessageItem({ message }: { message: Message }) {
  const { sender, mine } = message;

  return (
    <div className={cn("flex items-end gap-3", mine && "justify-end")}>
      {!mine && <UserAvatar person={sender} />}
      <div
        className={cn(
          "flex max-w-[75%] min-w-0 flex-col gap-1",
          mine && "items-end",
        )}
      >
        <p className="flex gap-2 text-xs">
          <span className="font-medium">
            {mine ? "You" : `${sender.firstName} ${sender.lastName}`}
          </span>
          <time
            dateTime={message.createdAt}
            className="text-muted-foreground tabular-nums"
          >
            {formatTime(message.createdAt)}
          </time>
        </p>
        <p
          className={cn(
            "rounded-2xl px-4 py-2.5 text-sm wrap-anywhere whitespace-pre-wrap",
            mine ? "bg-primary text-primary-foreground" : "bg-muted",
          )}
        >
          {message.body}
        </p>
      </div>
    </div>
  );
}

function isAtBottom(list: HTMLElement) {
  return (
    list.scrollHeight - list.scrollTop - list.clientHeight <
    STICK_TO_BOTTOM_OFFSET
  );
}
