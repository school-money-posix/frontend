import { notFound } from "next/navigation";
import { DirectConversationView } from "@/components/conversation/direct-conversation-view";

export default async function AdminConversationPage({
  params,
}: PageProps<"/admin/messages/[id]">) {
  const conversationId = Number((await params).id);
  if (!Number.isInteger(conversationId)) {
    notFound();
  }
  return <DirectConversationView conversationId={conversationId} />;
}
