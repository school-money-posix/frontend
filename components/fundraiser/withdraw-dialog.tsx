"use client";

import { ArrowCounterClockwiseIcon, ShieldIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogLock,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useRequest } from "@/hooks/use-request";
import { formatCoinsToAmount } from "@/lib/amount";
import { formatDateTime } from "@/lib/date";
import type { Fundraiser, Payment } from "@/types/fundraiser";

export function WithdrawDialog({
  fundraiser,
  payment,
  amount,
  onWithdrawn,
}: {
  fundraiser: Fundraiser;
  payment: Payment;
  amount: number;
  onWithdrawn: () => void;
}) {
  const request = useRequest();
  const [isOpen, setIsOpen] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [error, setError] = useState<string>();
  const { child } = payment;
  const childName = `${child.firstName} ${child.lastName}`;

  const withdraw = async () => {
    setIsWithdrawing(true);
    setError(undefined);
    try {
      await request(
        "POST",
        `/fundraisers/${fundraiser.id}/children/${child.id}/withdraw`,
      );
    } catch (error) {
      setError(messageFor(error));
      setIsWithdrawing(false);
      return;
    }
    toast.success(`${formatCoinsToAmount(amount)} returned to your wallet`);
    setIsOpen(false);
    onWithdrawn();
  };

  const changeOpen = (open: boolean) => {
    setIsOpen(open);
    setError(undefined);
    setIsWithdrawing(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          aria-label={`Withdraw payment for ${childName}`}
        >
          <ArrowCounterClockwiseIcon />
          Withdraw
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogLock active={isWithdrawing} />
        <DialogHeader>
          <DialogTitle className="text-base">Withdraw payment?</DialogTitle>
          <DialogDescription>
            What you paid for {child.firstName} will return to your wallet.
          </DialogDescription>
        </DialogHeader>
        <dl className="flex flex-col gap-3 rounded-lg border p-4 text-sm">
          <Row label="Fundraiser" value={fundraiser.goal} />
          <Row label="Child" value={childName} />
          <Row label="Payment date" value={formatDateTime(payment.createdAt)} />
          <div className="flex items-center justify-between gap-4 border-t pt-3">
            <dt className="text-muted-foreground">Amount to return</dt>
            <dd className="text-lg font-semibold">
              {formatCoinsToAmount(amount)}
            </dd>
          </div>
        </dl>
        <p className="flex items-start gap-2 rounded-lg bg-warning px-3 py-2.5 text-xs text-warning-foreground">
          <ShieldIcon className="mt-0.5 size-4 shrink-0" />
          You can withdraw a payment only until the treasurer pays money out or
          closes the fundraiser.
        </p>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isWithdrawing}
            onClick={() => changeOpen(false)}
            className="px-4"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={isWithdrawing}
            onClick={withdraw}
            className="px-4"
          >
            <ArrowCounterClockwiseIcon />
            Withdraw {formatCoinsToAmount(amount)}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium wrap-anywhere">{value}</dd>
    </div>
  );
}

function messageFor(error: unknown) {
  if (error instanceof Response && error.status === 409) {
    return "This payment can't be withdrawn now. If the treasurer has paid money out, you will get your share of what is left when the fundraiser is closed.";
  }
  return "Something went wrong. Please try again.";
}
