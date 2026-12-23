"use client";

import { ArrowLeftIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConversationView } from "@/components/conversation/conversation-view";
import { useConversationsContext } from "@/components/conversation/messages-view";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import { describeContact } from "@/lib/conversation";
import type { Contact } from "@/types/conversation";

export function DirectConversationView({
  conversationId,
}: {
  conversationId: number;
}) {
  const { state, variant, reload } = useConversationsContext();

  if (state?.status !== "ready") {
    return null;
  }
  const conversation = state.conversations.find(
    ({ id }) => id === conversationId,
  );
  if (!conversation) {
    notFound();
  }

  return (
    <ConversationView
      key={conversationId}
      path={`/conversations/${conversationId}`}
      header={
        <DirectConversationHeader
          contact={conversation.otherParticipant}
          backHref={variant.path}
        />
      }
      onSent={reload}
    />
  );
}

function DirectConversationHeader({
  contact,
  backHref,
}: {
  contact: Contact;
  backHref: string;
}) {
  const description = describeContact(contact);

  return (
    <div className="flex items-center gap-3 border-b px-6 py-4">
      <Button
        asChild
        variant="ghost"
        size="icon-sm"
        className="-ml-2 md:hidden"
      >
        <Link href={backHref} aria-label="Back to conversations">
          <ArrowLeftIcon />
        </Link>
      </Button>
      <UserAvatar person={contact} size="lg" />
      <div className="flex min-w-0 flex-col">
        <h2 className="truncate font-medium">
          {contact.firstName} {contact.lastName}
        </h2>
        {description && (
          <p className="truncate text-sm text-muted-foreground">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
