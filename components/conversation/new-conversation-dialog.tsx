"use client";

import {
  ChatCircleIcon,
  CheckIcon,
  PencilSimpleIcon,
  PlusIcon,
} from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { SearchInput } from "@/components/search-input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogLock,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { UserAvatar } from "@/components/user-avatar";
import { useRequest } from "@/hooks/use-request";
import {
  describeContact,
  matchesSearch,
  messagesVariants,
  type MessagesVariant,
} from "@/lib/conversation";
import { cn } from "@/lib/utils";
import type { Contact, DirectConversation } from "@/types/conversation";

export function NewConversationDialog({
  variant,
  onStarted,
}: {
  variant: MessagesVariant;
  onStarted: (conversation: DirectConversation) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const Icon = variant === messagesVariants.admin ? PencilSimpleIcon : PlusIcon;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="px-4">
          <Icon />
          {variant.start}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-base">{variant.start}</DialogTitle>
          <DialogDescription>{variant.startDescription}</DialogDescription>
        </DialogHeader>
        <ContactPicker
          variant={variant}
          onStarted={onStarted}
          onClose={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function ContactPicker({
  variant,
  onStarted,
  onClose,
}: {
  variant: MessagesVariant;
  onStarted: (conversation: DirectConversation) => void;
  onClose: () => void;
}) {
  const router = useRouter();
  const request = useRequest();
  const [contacts, setContacts] = useState<Contact[] | null>();
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<number>();
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    request("GET", "/conversations/contacts")
      .then((res) => res.json())
      .then((data: { contacts: Contact[] }) => setContacts(data.contacts))
      .catch(() => setContacts(null));
  }, [request]);

  const visible = (contacts ?? []).filter((contact) =>
    matchesSearch(search, [
      `${contact.firstName} ${contact.lastName}`,
      contact.className,
      contact.school,
    ]),
  );

  const start = async () => {
    setIsStarting(true);
    setError(undefined);
    try {
      const res = await request("POST", "/conversations", {
        userId: selectedId,
      });
      const conversation: DirectConversation = await res.json();
      onStarted(conversation);
      onClose();
      router.push(`${variant.path}/${conversation.id}`);
    } catch (error) {
      setIsStarting(false);
      setError(
        error instanceof Response && error.status === 403
          ? "You can't write to this person."
          : "Something went wrong. Please try again.",
      );
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <DialogLock active={isStarting} />
      <SearchInput
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={`${variant.searchContacts}…`}
        aria-label={variant.searchContacts}
      />
      {contacts === undefined && (
        <p role="status" className="text-sm text-muted-foreground">
          Loading…
        </p>
      )}
      {contacts === null && (
        <p role="alert" className="text-sm text-destructive">
          Couldn&apos;t load the people you can write to.
        </p>
      )}
      {contacts && visible.length === 0 && (
        <p className="text-sm text-muted-foreground">
          {contacts.length === 0
            ? "There is nobody you can write to yet."
            : "Nobody matches your search."}
        </p>
      )}
      {visible.length > 0 && (
        <ul className="max-h-80 overflow-y-auto rounded-lg border">
          {visible.map((contact) => {
            const isSelected = contact.id === selectedId;

            return (
              <li key={contact.id} className="border-b last:border-b-0">
                <button
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(contact.id)}
                  className={cn(
                    "flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/50",
                    isSelected && "bg-muted hover:bg-muted",
                  )}
                >
                  <UserAvatar person={contact} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-medium">
                      {contact.firstName} {contact.lastName}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {describeContact(contact)}
                    </span>
                  </span>
                  {isSelected && <CheckIcon className="size-5 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={isStarting}
          onClick={onClose}
          className="px-4"
        >
          Cancel
        </Button>
        <Button
          type="button"
          disabled={!selectedId || isStarting}
          onClick={start}
          className="px-4"
        >
          <ChatCircleIcon />
          Start conversation
        </Button>
      </DialogFooter>
    </div>
  );
}
