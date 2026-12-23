import { notFound } from "next/navigation";
import { DirectChat } from "@/components/conversation/direct-chat";

export default async function AdminConversationPage({
  params,
}: PageProps<"/admin/messages/[id]">) {
  const conversationId = Number((await params).id);
  if (!Number.isInteger(conversationId)) {
    notFound();
  }
  return <DirectChat conversationId={conversationId} />;
}
