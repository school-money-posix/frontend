import { CaretRightIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { PaymentStatusBadge } from "@/components/fundraiser/payment-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UserAvatar } from "@/components/user-avatar";
import { formatCoinsToAmount } from "@/lib/amount";
import { countPaidChildren, describeParents } from "@/lib/fundraiser";
import { cn } from "@/lib/utils";
import type { PayableChild } from "@/types/fundraiser";

const INITIAL_COUNT = 5;

export function ChildrenPaymentsCard({
  items,
  isClosed,
  canPay,
  onPay,
}: {
  items: PayableChild[];
  isClosed: boolean;
  canPay: boolean;
  onPay: (childId: number) => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? items : items.slice(0, INITIAL_COUNT);
  const hidden = items.length - visible.length;

  return (
    <Card className="gap-4 px-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-medium">Children and payments</h2>
        <span className="text-sm text-muted-foreground">
          {countPaidChildren(items)}/{items.length} paid
        </span>
      </div>
      {items.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No children in this class yet.
        </p>
      ) : (
        <Table>
          <TableHeader className="text-xs">
            <TableRow>
              <TableHead className="h-8 pl-0 text-muted-foreground">
                Child
              </TableHead>
              <TableHead className="h-8 text-right text-muted-foreground">
                Paid
              </TableHead>
              <TableHead className="h-8 text-right text-muted-foreground max-sm:hidden">
                Due
              </TableHead>
              <TableHead className="h-8 text-muted-foreground">
                Status
              </TableHead>
              <TableHead className="h-8 pr-0">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((child) => (
              <TableRow key={child.id} className="h-14">
                <TableCell className="pl-0 whitespace-normal">
                  <div className="flex items-center gap-3">
                    <UserAvatar person={child} />
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {child.firstName} {child.lastName}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {describeParents(child)}
                      </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-right font-medium">
                  {formatCoinsToAmount(child.paidAmount)}
                </TableCell>
                <TableCell
                  className={cn(
                    "text-right max-sm:hidden",
                    child.amountDue === 0 && "text-muted-foreground",
                  )}
                >
                  {isClosed ? "—" : formatCoinsToAmount(child.amountDue)}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    <PaymentStatusBadge status={child.status} />
                    {child.hasLeft && <Badge variant="outline">Left</Badge>}
                  </div>
                </TableCell>
                <TableCell className="pr-0 text-right">
                  {canPay && child.amountDue > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      aria-label={`Pay for ${child.firstName} ${child.lastName}`}
                      onClick={() => onPay(child.id)}
                    >
                      Pay
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {hidden > 0 && (
        <Button
          type="button"
          variant="ghost"
          onClick={() => setShowAll(true)}
          className="self-center"
        >
          <CaretRightIcon />
          Show all children ({items.length})
        </Button>
      )}
    </Card>
  );
}
