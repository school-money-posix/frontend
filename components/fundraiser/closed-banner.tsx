import { LockSimpleIcon } from "@phosphor-icons/react";
import { formatCoinsToAmount } from "@/lib/amount";
import { formatDate } from "@/lib/date";

export function ClosedBanner({
  closedAt,
  surplus,
}: {
  closedAt: string;
  surplus: number;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-muted p-4 text-sm">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background text-muted-foreground">
        <LockSimpleIcon className="size-5" />
      </div>
      <div className="flex flex-col gap-0.5">
        <p className="font-medium">
          Fundraiser closed on {formatDate(closedAt)} · read-only view
        </p>
        <p className="text-muted-foreground">
          Payments, withdrawals and payouts are blocked.
          {surplus > 0 &&
            ` The surplus of ${formatCoinsToAmount(surplus)} went back to the payers' wallets in proportion to their payments.`}
        </p>
      </div>
    </div>
  );
}
