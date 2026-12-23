"use client";

import { ChatCircleIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useRequest } from "@/hooks/use-request";

export function MessageButton({
  userId,
  name,
}: {
  userId: number;
  name: string;
}) {
  const request = useRequest();
  const router = useRouter();
  const [isStarting, setIsStarting] = useState(false);

  const startConversation = async () => {
    setIsStarting(true);
    try {
      const res = await request("POST", "/conversations", { userId });
      const conversation: { id: number } = await res.json();
      router.push(`/messages/${conversation.id}`);
    } catch (error) {
      toast.error(
        error instanceof Response && error.status === 403
          ? `You can't message ${name}.`
          : "Something went wrong. Please try again.",
      );
      setIsStarting(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={isStarting}
      aria-label={`Message ${name}`}
      onClick={startConversation}
    >
      <ChatCircleIcon />
      Message
    </Button>
  );
}
