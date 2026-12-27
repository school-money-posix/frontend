"use client";

import { LockSimpleIcon } from "@phosphor-icons/react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UserAvatar } from "@/components/user-avatar";
import { useRequest } from "@/hooks/use-request";
import { useResource } from "@/hooks/use-resource";
import { formatCoinsToAmount, formatCoinsToSignedAmount } from "@/lib/amount";
import { FUNDRAISER_CHANGED } from "@/lib/fundraiser";
import type { ClosingRefund, Fundraiser } from "@/types/fundraiser";

const VISIBLE_REFUNDS = 4;

export function CloseFundraiserDialog({
  fundraiser,
  onChanged,
}: {
  fundraiser: Fundraiser;
  onChanged: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const changeOpen = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      onChanged();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="px-4">
          <LockSimpleIcon />
          Close
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">Close the fundraiser?</DialogTitle>
          <DialogDescription>
            After closing, no one can pay, withdraw or pay money out. The
            surplus goes back to the payers in proportion to their payments.
          </DialogDescription>
        </DialogHeader>
        <ClosingDetails
          fundraiser={fundraiser}
          onChanged={onChanged}
          onClose={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function ClosingDetails({
  fundraiser,
  onChanged,
  onClose,
}: {
  fundraiser: Fundraiser;
  onChanged: () => void;
  onClose: () => void;
}) {
  const request = useRequest();
  const preview = useResource<ClosingRefund[]>(
    `/fundraisers/${fundraiser.id}/closing-refunds/preview`,
  );
  const [isClosing, setIsClosing] = useState(false);
  const [hasError, setHasError] = useState(false);

  const closeFundraiser = async () => {
    setIsClosing(true);
    setHasError(false);
    try {
      await request("POST", `/fundraisers/${fundraiser.id}/close`);
    } catch (error) {
      if (error instanceof Response && error.status === 409) {
        toast.error(FUNDRAISER_CHANGED);
        onClose();
        onChanged();
        return;
      }
      setHasError(true);
      setIsClosing(false);
      return;
    }
    toast.success("Fundraiser closed");
    onClose();
    onChanged();
  };

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <DialogLock active={isClosing} />
      <dl className="flex flex-col gap-3 rounded-lg bg-muted p-4">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Collected</dt>
          <dd className="font-medium">
            {formatCoinsToAmount(fundraiser.collectedAmount)}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">Paid out</dt>
          <dd className="font-medium">
            {formatCoinsToSignedAmount(-fundraiser.paidOutAmount)}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 border-t pt-3">
          <dt className="text-muted-foreground">Surplus to return</dt>
          <dd className="text-lg font-semibold text-accent-foreground">
            {formatCoinsToAmount(fundraiser.balance)}
          </dd>
        </div>
      </dl>
      {!preview && (
        <p role="status" className="text-muted-foreground">
          Loading the refunds…
        </p>
      )}
      {preview && !preview.data && (
        <p role="alert" className="text-destructive">
          Couldn&apos;t load the refunds. Please try again.
        </p>
      )}
      {preview?.data && preview.data.length > 0 && (
        <RefundsTable refunds={preview.data} />
      )}
      <p className="flex items-start gap-2 rounded-lg bg-destructive-muted px-3 py-2.5 text-xs text-destructive-muted-foreground">
        <LockSimpleIcon className="mt-0.5 size-4 shrink-0" />
        This can&apos;t be undone.
      </p>
      {hasError && (
        <p role="alert" className="text-destructive">
          Something went wrong. Please try again.
        </p>
      )}
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={isClosing}
          onClick={onClose}
          className="px-4"
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant="destructive"
          disabled={!preview?.data || isClosing}
          onClick={closeFundraiser}
          className="px-4"
        >
          Close fundraiser
        </Button>
      </DialogFooter>
    </div>
  );
}

function RefundsTable({ refunds }: { refunds: ClosingRefund[] }) {
  const hiddenCount = refunds.length - VISIBLE_REFUNDS;
  const total = refunds.reduce((sum, { amount }) => sum + amount, 0);

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="h-8 pl-0">
              Refunds ({refunds.length})
            </TableHead>
            <TableHead className="h-8 text-right text-xs text-muted-foreground">
              Paid
            </TableHead>
            <TableHead className="h-8 pr-0 text-right text-xs text-muted-foreground">
              Refund
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {refunds
            .slice(0, VISIBLE_REFUNDS)
            .map(({ child, paidBy, paidAmount, amount }) => (
              <TableRow key={`${child.id}-${paidBy.id}`}>
                <TableCell className="pl-0 whitespace-normal">
                  <div className="flex items-center gap-3">
                    <UserAvatar person={paidBy} />
                    <div className="flex min-w-0 flex-col">
                      <span className="font-medium wrap-anywhere">
                        {paidBy.firstName} {paidBy.lastName}
                      </span>
                      <span className="text-xs text-muted-foreground wrap-anywhere">
                        for {child.firstName} {child.lastName}
                      </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right text-muted-foreground">
                  {formatCoinsToAmount(paidAmount)}
                </TableCell>
                <TableCell className="pr-0 text-right font-semibold text-accent-foreground">
                  {formatCoinsToSignedAmount(amount)}
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
      {hiddenCount > 0 && (
        <p className="border-t pt-3 text-xs text-muted-foreground">
          + {hiddenCount} more · {formatCoinsToAmount(total)} in total
        </p>
      )}
    </div>
  );
}
