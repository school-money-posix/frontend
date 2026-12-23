import type { ClassPerson } from "@/types/class";

export type Message = {
  id: number;
  body: string;
  createdAt: string;
  sender: ClassPerson;
  mine: boolean;
};

export type ContactRole = "admin" | "treasurer" | "parent";

export type Contact = ClassPerson & {
  role?: ContactRole;
  className?: string;
  school?: string;
  childName?: string;
};

export type DirectConversation = {
  id: number;
  otherParticipant: Contact;
  lastMessage: Pick<Message, "body" | "createdAt" | "mine"> | null;
  unreadCount: number;
};

export type ClassConversation = {
  classId: number;
  className: string;
  school: string;
  treasurer: ClassPerson;
  parentCount: number;
  unreadCount: number;
};

export type UnreadCount = {
  unreadCount: number;
};
