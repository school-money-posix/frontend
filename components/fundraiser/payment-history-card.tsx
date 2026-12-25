import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  CaretRightIcon,
} from "@phosphor-icons/react";
import { useState } from "react";
import { WithdrawDialog } from "@/components/fundraiser/withdraw-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatCoinsToAmount, formatCoinsToSignedAmount } from "@/lib/amount";
import { formatDateTime } from "@/lib/date";
import { findWithdrawablePayments } from "@/lib/fundraiser";
import { cn } from "@/lib/utils";
import type { Fundraiser, Payment } from "@/types/fundraiser";

const INITIAL_COUNT = 5;

export function PaymentHistoryCard({
  fundraiser,
  payments,
  userId,
  onWithdrawn,
}: {
  fundraiser: Fundraiser;
  payments: Payment[];
  userId: number;
  onWithdrawn: () => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const canWithdraw = fundraiser.paidOutAmount === 0 && !fundraiser.closedAt;
  const withdrawable = findWithdrawablePayments(payments, userId);
  const visible = showAll ? payments : payments.slice(0, INITIAL_COUNT);
  const hidden = payments.length - visible.length;

  return (
    <Card className="gap-4 px-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-medium">Payment history</h2>
        <span className="text-sm text-muted-foreground">
          Fundraiser account balance: {formatCoinsToAmount(fundraiser.balance)}
        </span>
      </div>
      {payments.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No payments yet.
        </p>
      ) : (
        <ul className="flex flex-col divide-y border-t">
          {visible.map((payment) => {
            const withdrawableAmount = withdrawable.get(payment.id);
            return (
              <PaymentRow
                key={payment.id}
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
          Show all payments ({payments.length})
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
  const Icon = isIncoming ? ArrowDownLeftIcon : ArrowUpRightIcon;
  const childName = `${child.firstName} ${child.lastName}`;
  const name = isMine ? "You" : `${paidBy.firstName} ${paidBy.lastName}`;
  const payer = isIncoming ? name : `Returned to ${isMine ? "you" : name}`;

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
        <Icon className="size-4" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="font-medium">
          {isIncoming ? "Payment for" : "Refund for"} {childName}
        </span>
        <span className="text-xs text-muted-foreground">
          {payer} · {formatDateTime(createdAt)}
        </span>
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
