"use client";

import { PaperPlaneTiltIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const MAX_MESSAGE_LENGTH = 2000;

export function MessageComposer({
  disabled,
  onSend,
}: {
  disabled?: boolean;
  onSend: (body: string) => Promise<void>;
}) {
  const [body, setBody] = useState("");
  const [isSending, setIsSending] = useState(false);
  const text = body.trim();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!text || isSending) {
      return;
    }
    setIsSending(true);
    try {
      await onSend(text);
      setBody("");
    } catch {
      toast.error("Couldn't send the message. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 border-t px-6 py-4">
      <Input
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder="Write a message…"
        aria-label="Message"
        autoComplete="off"
        maxLength={MAX_MESSAGE_LENGTH}
        disabled={disabled}
      />
      <Button
        type="submit"
        disabled={disabled || !text || isSending}
        className="px-4"
      >
        <PaperPlaneTiltIcon />
        Send
      </Button>
    </form>
  );
}
