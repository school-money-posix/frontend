"use client";

import { Chat } from "@/components/conversation/chat";
import { Card } from "@/components/ui/card";
import type { ClassConversation } from "@/types/conversation";

export function ChatTab({ conversation }: { conversation: ClassConversation }) {
  const { classId, className, parentCount } = conversation;

  return (
    <Card className="h-[36rem] gap-0 py-0">
      <Chat
        path={`/classes/${classId}/conversation`}
        header={
          <div className="flex flex-col gap-0.5 border-b px-6 py-4">
            <h2 className="font-medium">Class {className} chat</h2>
            <p className="text-sm text-muted-foreground">
              Treasurer and {parentCount}{" "}
              {parentCount === 1 ? "parent" : "parents"}
            </p>
          </div>
        }
      />
    </Card>
  );
}
