import {
  ArrowCounterClockwiseIcon,
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  CaretRightIcon,
  type Icon,
} from "@phosphor-icons/react";
import { useState } from "react";
import { WithdrawDialog } from "@/components/fundraiser/withdraw-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatCoinsToAmount, formatCoinsToSignedAmount } from "@/lib/amount";
import { formatDate, formatDateTime } from "@/lib/date";
import {
  buildHistory,
  findWithdrawablePayments,
  sumAmounts,
} from "@/lib/fundraiser";
import { cn } from "@/lib/utils";
import type { Fundraiser, Payment, Payout } from "@/types/fundraiser";

const INITIAL_COUNT = 5;

export function PaymentHistoryCard({
  fundraiser,
  payments,
  payouts,
  closingRefunds,
  userId,
  canWithdraw,
  onWithdrawn,
}: {
  fundraiser: Fundraiser;
  payments: Payment[];
  payouts: Payout[];
  closingRefunds: Payment[];
  userId: number;
  canWithdraw: boolean;
  onWithdrawn: () => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const withdrawable = findWithdrawablePayments(payments, userId);
  const history = buildHistory(payments, payouts, closingRefunds);
  const visible = showAll ? history : history.slice(0, INITIAL_COUNT);
  const hidden = history.length - visible.length;

  return (
    <Card className="gap-4 px-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-medium">Payment and payout history</h2>
        <span className="text-sm text-muted-foreground">
          Fundraiser account balance: {formatCoinsToAmount(fundraiser.balance)}
        </span>
      </div>
      {history.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No payments yet.
        </p>
      ) : (
        <ul className="flex flex-col divide-y border-t">
          {visible.map((entry) => {
            if (entry.type === "closing") {
              return (
                <ClosingRow
                  key="closing"
                  refunds={entry.refunds}
                  userId={userId}
                />
              );
            }
            if (entry.type === "payout") {
              const { payout } = entry;
              return <PayoutRow key={`payout-${payout.id}`} payout={payout} />;
            }
            const { payment } = entry;
            const withdrawableAmount = withdrawable.get(payment.id);
            return (
              <PaymentRow
                key={`payment-${payment.id}`}
                payment={payment}
                isMine={payment.paidBy.id === userId}
                action={
                  canWithdraw &&
                  withdrawableAmount !== undefined && (
                    <WithdrawDialog
                      fundraiser={fundraiser}
                      payment={payment}
                      amount={withdrawableAmount}
                      onWithdrawn={onWithdrawn}
                    />
                  )
                }
              />
            );
          })}
        </ul>
      )}
      {hidden > 0 && (
        <Button
          type="button"
          variant="ghost"
          onClick={() => setShowAll(true)}
          className="self-center"
        >
          <CaretRightIcon />
          Show full history ({history.length})
        </Button>
      )}
    </Card>
  );
}

function PaymentRow({
  payment,
  isMine,
  action,
}: {
  payment: Payment;
  isMine: boolean;
  action: React.ReactNode;
}) {
  const { child, paidBy, amount, createdAt } = payment;
  const isIncoming = amount > 0;
  const childName = `${child.firstName} ${child.lastName}`;
  const name = isMine ? "You" : `${paidBy.firstName} ${paidBy.lastName}`;
  const payer = isIncoming ? name : `Returned to ${isMine ? "you" : name}`;

  return (
    <HistoryRow
      title={`${isIncoming ? "Payment for" : "Refund for"} ${childName}`}
      details={`${payer} · ${formatDateTime(createdAt)}`}
      amount={amount}
      action={action}
    />
  );
}

function PayoutRow({ payout }: { payout: Payout }) {
  const { amount, title, createdAt } = payout;

  return (
    <HistoryRow
      title={`${amount > 0 ? "Payout" : "Return"}: ${title}`}
      details={`Treasurer · ${formatDate(createdAt)}`}
      amount={-amount}
    />
  );
}

function ClosingRow({
  refunds,
  userId,
}: {
  refunds: Payment[];
  userId: number;
}) {
  const payersCount = new Set(refunds.map(({ paidBy }) => paidBy.id)).size;
  const myRefunds = refunds.filter(({ paidBy }) => paidBy.id === userId);
  const details = [
    `${payersCount} ${payersCount === 1 ? "payer" : "payers"}`,
    ...(myRefunds.length > 0
      ? [`you got back ${formatCoinsToAmount(-sumAmounts(myRefunds))}`]
      : []),
    formatDate(refunds[0].createdAt),
  ];

  return (
    <HistoryRow
      icon={ArrowCounterClockwiseIcon}
      title="Surplus returned to payers"
      details={details.join(" · ")}
      amount={sumAmounts(refunds)}
    />
  );
}

function HistoryRow({
  icon,
  title,
  details,
  amount,
  action,
}: {
  icon?: Icon;
  title: string;
  details: string;
  amount: number;
  action?: React.ReactNode;
}) {
  const isIncoming = amount > 0;
  const RowIcon = icon ?? (isIncoming ? ArrowDownLeftIcon : ArrowUpRightIcon);

  return (
    <li className="flex items-center gap-3 py-3">
      <div
        className={cn(
          "flex size-8 shrink-0 items-center justify-center rounded-lg",
          isIncoming
            ? "bg-accent text-accent-foreground"
            : "bg-muted text-muted-foreground",
        )}
      >
        <RowIcon className="size-4" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="font-medium wrap-anywhere">{title}</span>
        <span className="text-xs text-muted-foreground">{details}</span>
      </div>
      <span
        className={cn(
          "font-semibold whitespace-nowrap",
          isIncoming && "text-accent-foreground",
        )}
      >
        {formatCoinsToSignedAmount(amount)}
      </span>
      {action}
    </li>
  );
}
