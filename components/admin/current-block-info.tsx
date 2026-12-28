import { ProhibitIcon } from "@phosphor-icons/react";
import { formatDateTime } from "@/lib/date";
import type { CurrentBlock } from "@/types/admin";

export function CurrentBlockInfo({ block }: { block: CurrentBlock }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border p-3 text-sm">
      <span className="flex items-center gap-2 font-medium text-destructive">
        <ProhibitIcon className="size-4 shrink-0" />
        Blocked {formatDateTime(block.blockedAt)}
      </span>
      <p className="pl-6 text-muted-foreground wrap-anywhere">{block.reason}</p>
    </div>
  );
}
