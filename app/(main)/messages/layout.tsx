import type { Metadata } from "next";
import { MessagesView } from "@/components/conversation/messages-view";

export const metadata: Metadata = {
  title: "Messages · SchoolMoney",
};

export default function MessagesLayout({ children }: LayoutProps<"/messages">) {
  return <MessagesView>{children}</MessagesView>;
}
