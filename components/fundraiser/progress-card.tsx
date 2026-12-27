import { CheckIcon, ClockIcon } from "@phosphor-icons/react";
import { ProgressBar } from "@/components/progress-bar";
import { Card } from "@/components/ui/card";
import { formatCoinsToAmount } from "@/lib/amount";
import { formatDate } from "@/lib/date";
import { countPaidChildren } from "@/lib/fundraiser";
import { cn } from "@/lib/utils";
import type { Fundraiser, PayableChild } from "@/types/fundraiser";

export function ProgressCard({
  fundraiser,
  items,
  isClosed,
  paidByMe,
  refundsToMe,
}: {
  fundraiser: Fundraiser;
  items: PayableChild[];
  isClosed: boolean;
  paidByMe: Map<number, number>;
  refundsToMe: Map<number, number>;
}) {
  const { collectedAmount, targetAmount } = fundraiser;
  const percent =
    targetAmount > 0 ? Math.floor((collectedAmount / targetAmount) * 100) : 0;

  return (
    <Card className="gap-4 px-6">
      <h2 className="text-base font-medium">Progress</h2>
      <p className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-3xl font-semibold">
          {formatCoinsToAmount(collectedAmount)}
        </span>
        <span className="text-muted-foreground">
          of {formatCoinsToAmount(targetAmount)}
        </span>
      </p>
      <div className="flex flex-col gap-2">
        <ProgressBar
          value={collectedAmount}
          max={targetAmount}
          label="Money collected"
        />
        <div className="flex justify-between gap-2 text-xs text-muted-foreground">
          <span>
            {countPaidChildren(items)}/{items.length} children paid
          </span>
          <span>{percent}%</span>
        </div>
      </div>
      <dl className="flex flex-col gap-3 border-t pt-4">
        <Row label="Payment deadline" value={formatDate(fundraiser.endDate)} />
        <Row
          label="Amount per child"
          value={formatCoinsToAmount(fundraiser.amountPerChild)}
        />
      </dl>
      {items
        .filter((child) => child.isMine)
        .map((child) => (
          <MyChildNote
            key={child.id}
            child={child}
            isClosed={isClosed}
            paidByMe={paidByMe.get(child.id) ?? 0}
            refunded={-(refundsToMe.get(child.id) ?? 0)}
          />
        ))}
    </Card>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}

function MyChildNote({
  child,
  isClosed,
  paidByMe,
  refunded,
}: {
  child: PayableChild;
  isClosed: boolean;
  paidByMe: number;
  refunded: number;
}) {
  const isPaid = child.status === "paid";
  const name = `${child.firstName} ${child.lastName}`;
  const Icon = isPaid ? CheckIcon : ClockIcon;
  const missing = isClosed
    ? "not fully paid"
    : `${formatCoinsToAmount(child.amountDue)} left to pay`;
  const title = `${name} — ${isPaid ? "paid" : missing}`;
  const paid = `You paid ${formatCoinsToAmount(paidByMe)}`;
  const details =
    refunded > 0
      ? `${paid} · ${formatCoinsToAmount(refunded)} refunded`
      : `${paid} from your wallet`;

  return (
    <div
      className={cn(
        "flex gap-3 rounded-lg p-3",
        isPaid
          ? "bg-accent text-accent-foreground"
          : "bg-warning text-warning-foreground",
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" />
      <div className="flex flex-col gap-0.5">
        <span className="font-medium">{title}</span>
        {paidByMe > 0 && <span className="text-xs">{details}</span>}
      </div>
    </div>
  );
}
