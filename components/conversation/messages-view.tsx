"use client";

import { useParams } from "next/navigation";
import { createContext, use } from "react";
import { ConversationList } from "@/components/conversation/conversation-list";
import { NewConversationDialog } from "@/components/conversation/new-conversation-dialog";
import { Card } from "@/components/ui/card";
import { useUnreadMessages } from "@/contexts/unreadMessagesContext";
import { useUser } from "@/contexts/userContext";
import {
  useConversations,
  type ConversationsState,
} from "@/hooks/use-conversations";
import { messagesVariants, type MessagesVariant } from "@/lib/conversation";
import { cn } from "@/lib/utils";

type ConversationsContextValue = {
  state: ConversationsState | undefined;
  variant: MessagesVariant;
  reload: () => void;
};

const ConversationsContext = createContext<ConversationsContextValue | null>(
  null,
);

export const useConversationsContext = () => use(ConversationsContext)!;

export function MessagesView({ children }: { children: React.ReactNode }) {
  const { user } = useUser();
  const params = useParams<{ id?: string }>();
  const activeId = params.id ? Number(params.id) : null;
  const { state, reload } = useConversations(activeId);
  const { refresh: refreshUnread } = useUnreadMessages();
  const variant = messagesVariants[user?.role ?? "user"];

  const changeConversations = () => {
    reload();
    refreshUnread();
  };

  return (
    <main className="flex h-svh flex-col gap-6 p-4 md:px-10 md:py-8">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Messages</h1>
          <p className="text-sm text-muted-foreground">{variant.description}</p>
        </div>
        <NewConversationDialog variant={variant} onStarted={reload} />
      </header>
      <Card className="min-h-0 flex-1 flex-row gap-0 py-0">
        <section
          aria-label="Conversations"
          className={cn(
            "flex w-full flex-col md:w-80 md:border-r lg:w-96",
            activeId && "max-md:hidden",
          )}
        >
          {state?.status === "ready" && (
            <ConversationList
              conversations={state.conversations}
              activeId={activeId}
              variant={variant}
              onChanged={changeConversations}
            />
          )}
          {state?.status === "error" && (
            <p role="alert" className="p-6 text-sm text-destructive">
              Couldn&apos;t load the conversations. Please try again.
            </p>
          )}
          {!state && (
            <p role="status" className="p-6 text-sm text-muted-foreground">
              Loading conversations…
            </p>
          )}
        </section>
        <section
          className={cn(
            "flex min-w-0 flex-1 flex-col",
            !activeId && "max-md:hidden",
          )}
        >
          <ConversationsContext value={{ state, variant, reload }}>
            {children}
          </ConversationsContext>
        </section>
      </Card>
    </main>
  );
}
