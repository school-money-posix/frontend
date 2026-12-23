"use client";

import { notFound } from "next/navigation";
import { MessageComposer } from "@/components/conversation/message-composer";
import { MessageList } from "@/components/conversation/message-list";
import { useMessages } from "@/hooks/use-messages";

export function ConversationView({
  path,
  header,
  onSent,
}: {
  path: string;
  header: React.ReactNode;
  onSent?: () => void;
}) {
  const { state, isLoadingOlder, loadOlder, send } = useMessages(path);

  if (state?.status === "not-found") {
    notFound();
  }

  const handleSend = async (body: string) => {
    await send(body);
    onSent?.();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {header}
      {state?.status === "ready" ? (
        <MessageList
          messages={state.messages}
          isLoadingOlder={isLoadingOlder}
          onLoadOlder={loadOlder}
        />
      ) : state ? (
        <p role="alert" className="m-auto text-sm text-destructive">
          Couldn&apos;t load the messages. Please try again.
        </p>
      ) : (
        <p role="status" className="m-auto text-sm text-muted-foreground">
          Loading messages…
        </p>
      )}
      <MessageComposer
        disabled={state?.status !== "ready"}
        onSend={handleSend}
      />
    </div>
  );
}
