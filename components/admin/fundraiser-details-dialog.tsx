import { CurrentBlockInfo } from "@/components/admin/current-block-info";
import { SummaryList } from "@/components/admin/summary-list";
import { TreasurerAccount } from "@/components/admin/treasurer-account";
import { FundraiserStatusBadge } from "@/components/fundraiser/fundraiser-status-badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { isBlockedIndirectly } from "@/lib/admin";
import { formatCollectedAmount } from "@/lib/amount";
import { formatDate } from "@/lib/date";
import type { AdminFundraiser } from "@/types/admin";

export function FundraiserDetailsDialog({
  fundraiser,
  onChanged,
}: {
  fundraiser: AdminFundraiser;
  onChanged: () => void;
}) {
  const { goal, class: schoolClass, treasurer, status, block } = fundraiser;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" aria-label={`Details of ${goal}`}>
          Details
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">Fundraiser details</DialogTitle>
          <DialogDescription className="sr-only">
            Status, collected amount and the treasurer&apos;s account of {goal}.
          </DialogDescription>
        </DialogHeader>
        <div className="flex min-w-0 flex-col gap-1">
          <span className="font-medium wrap-anywhere">{goal}</span>
          <span className="text-xs text-muted-foreground wrap-anywhere">
            Class {schoolClass.name} · {schoolClass.school}
          </span>
          <FundraiserStatusBadge status={status} />
        </div>
        {block && <CurrentBlockInfo block={block} />}
        {isBlockedIndirectly(fundraiser) && (
          <p className="rounded-lg bg-warning p-3 text-sm text-warning-foreground">
            This fundraiser is blocked because its class or treasurer is
            blocked. Unblock the class on the Classes page, or the treasurer
            below.
          </p>
        )}
        <SummaryList
          rows={[
            {
              label: "Collected",
              value: formatCollectedAmount(
                fundraiser.collectedAmount,
                fundraiser.targetAmount,
              ),
            },
            { label: "Deadline", value: formatDate(fundraiser.endDate) },
          ]}
        />
        <TreasurerAccount treasurer={treasurer} onChanged={onChanged} />
      </DialogContent>
    </Dialog>
  );
}
