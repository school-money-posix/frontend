import type { Contact, Message } from "@/types/conversation";
import type { Role } from "@/types/user";

export const messagesVariants = {
  user: {
    path: "/messages",
    description:
      "Private conversations with parents, treasurers and the administrator.",
    searchConversations: "Search conversations",
    start: "New conversation",
    startDescription: "Choose who you want to write to.",
    searchContacts: "Search people",
  },
  admin: {
    path: "/admin/messages",
    description: "Conversations with class treasurers.",
    searchConversations: "Search treasurers",
    start: "Write to a treasurer",
    startDescription: "Choose the class treasurer you want to write to.",
    searchContacts: "Search treasurer or class",
  },
} satisfies Record<Role, Record<string, string>>;

export type MessagesVariant = (typeof messagesVariants)[Role];

export function describeContact(contact: Contact) {
  switch (contact.role) {
    case "admin":
      return "Technical support";
    case "treasurer":
      return `Treasurer of class ${contact.className} · ${contact.school}`;
    case "parent":
      return `Parent of ${contact.childName} · class ${contact.className}`;
    default:
      return null;
  }
}

export function matchesSearch(search: string, values: (string | undefined)[]) {
  const query = search.trim().toLowerCase();
  return values.some((value) => value?.toLowerCase().includes(query));
}

export function mergeMessages(current: Message[], incoming: Message[]) {
  const byId = new Map(current.map((message) => [message.id, message]));
  for (const message of incoming) {
    byId.set(message.id, message);
  }
  return [...byId.values()].sort((a, b) => a.id - b.id);
}
