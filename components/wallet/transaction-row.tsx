import { ArrowDownLeftIcon, ArrowUpRightIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatCoinsToSignedAmount } from "@/lib/amount";
import { formatDate } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { Transaction } from "@/types/wallet";

export function TransactionRow({ transaction }: { transaction: Transaction }) {
  const { direction, status, amount, title, details, createdAt } = transaction;
  const isIncoming = direction === "in";
  const Icon = isIncoming ? ArrowDownLeftIcon : ArrowUpRightIcon;
  const date = formatDate(createdAt);
  const statusBadge =
    status === "pending" ? (
      <Badge variant="warning">In progress</Badge>
    ) : (
      <Badge variant="secondary">Completed</Badge>
    );

  return (
    <TableRow>
      <TableCell className="py-3 pl-4 whitespace-normal">
        <div className="flex items-center gap-3">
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
          <div className="flex flex-col">
            <span className="font-medium wrap-anywhere">{title}</span>
            <span className="text-xs text-muted-foreground">{details}</span>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground md:hidden">
              {date}
              {statusBadge}
            </div>
          </div>
        </div>
      </TableCell>
      <TableCell className="text-muted-foreground max-md:hidden">
        {date}
      </TableCell>
      <TableCell className="max-md:hidden">{statusBadge}</TableCell>
      <TableCell
        className={cn(
          "pr-4 text-right font-semibold",
          isIncoming && "text-accent-foreground",
        )}
      >
        {formatCoinsToSignedAmount(isIncoming ? amount : -amount)}
      </TableCell>
    </TableRow>
  );
}
