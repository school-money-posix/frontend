import { notFound } from "next/navigation";
import { DirectChat } from "@/components/conversation/direct-chat";

export default async function ConversationPage({
  params,
}: PageProps<"/messages/[id]">) {
  const conversationId = Number((await params).id);
  if (!Number.isInteger(conversationId)) {
    notFound();
  }
  return <DirectChat conversationId={conversationId} />;
}
