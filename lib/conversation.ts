import type { Contact, Message } from "@/types/conversation";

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
