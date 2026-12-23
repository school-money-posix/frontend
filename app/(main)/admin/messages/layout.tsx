import type { Metadata } from "next";
import { MessagesView } from "@/components/conversation/messages-view";

export const metadata: Metadata = {
  title: "Messages · SchoolMoney",
};

export default function AdminMessagesLayout({
  children,
}: LayoutProps<"/admin/messages">) {
  return <MessagesView>{children}</MessagesView>;
}
