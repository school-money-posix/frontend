import { FundraiserBlockDialog } from "@/components/admin/fundraiser-block-dialog";
import { FundraiserDetailsDialog } from "@/components/admin/fundraiser-details-dialog";
import { FundraiserStatusBadge } from "@/components/fundraiser/fundraiser-status-badge";
import { TableCell, TableRow } from "@/components/ui/table";
import { isBlockedIndirectly } from "@/lib/admin";
import { formatCollectedAmount } from "@/lib/amount";
import { formatDate } from "@/lib/date";
import type { AdminFundraiser } from "@/types/admin";

export function FundraiserRow({
  fundraiser,
  onChanged,
}: {
  fundraiser: AdminFundraiser;
  onChanged: () => void;
}) {
  const { goal, class: schoolClass, treasurer } = fundraiser;
  const collectedAmount = formatCollectedAmount(
    fundraiser.collectedAmount,
    fundraiser.targetAmount,
  );
  const statusInfo = (
    <div className="flex flex-col gap-1">
      <FundraiserStatusBadge status={fundraiser.status} />
      {isBlockedIndirectly(fundraiser) && (
        <span className="text-xs text-muted-foreground">
          through its class or treasurer
        </span>
      )}
    </div>
  );

  return (
    <TableRow>
      <TableCell className="py-3 pl-4 whitespace-normal">
        <div className="flex flex-col">
          <span className="font-medium wrap-anywhere">{goal}</span>
          <span className="text-xs text-muted-foreground wrap-anywhere">
            Class {schoolClass.name} · {schoolClass.school}
          </span>
          <div className="mt-1 flex flex-col gap-1 lg:hidden">
            <span className="text-xs">{collectedAmount}</span>
            {statusInfo}
          </div>
        </div>
      </TableCell>
      <TableCell className="whitespace-normal max-xl:hidden">
        {treasurer.firstName} {treasurer.lastName}
      </TableCell>
      <TableCell className="max-lg:hidden">{collectedAmount}</TableCell>
      <TableCell className="text-muted-foreground max-xl:hidden">
        {formatDate(fundraiser.endDate)}
      </TableCell>
      <TableCell className="max-lg:hidden">{statusInfo}</TableCell>
      <TableCell className="pr-4">
        <div className="flex items-center justify-end gap-2 max-lg:flex-col max-lg:items-end">
          <FundraiserDetailsDialog
            fundraiser={fundraiser}
            onChanged={onChanged}
          />
          <FundraiserBlockDialog
            fundraiser={fundraiser}
            onChanged={onChanged}
          />
        </div>
      </TableCell>
    </TableRow>
  );
}
