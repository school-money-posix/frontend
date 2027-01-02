import { ClassAvatar } from "@/components/admin/class-avatar";
import { CurrentBlockInfo } from "@/components/admin/current-block-info";
import { StatusBadge } from "@/components/admin/status-badge";
import { SummaryList } from "@/components/admin/summary-list";
import { TreasurerAccount } from "@/components/admin/treasurer-account";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { AdminClass } from "@/types/admin";

export function ClassDetailsDialog({
  schoolClass,
  onChanged,
}: {
  schoolClass: AdminClass;
  onChanged: () => void;
}) {
  const { name, school, status, block, treasurer } = schoolClass;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          aria-label={`Details of class ${name}`}
        >
          Details
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">Class details</DialogTitle>
          <DialogDescription className="sr-only">
            Status, numbers and the treasurer&apos;s account of class {name}.
          </DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-3">
          <ClassAvatar name={name} size="lg" />
          <div className="flex min-w-0 flex-col gap-1">
            <span className="font-medium wrap-anywhere">Class {name}</span>
            <span className="text-xs text-muted-foreground wrap-anywhere">
              {school}
            </span>
            <StatusBadge status={status} />
          </div>
        </div>
        {block && <CurrentBlockInfo block={block} />}
        <SummaryList
          rows={[
            { label: "Children", value: String(schoolClass.childrenCount) },
            {
              label: "Active fundraisers",
              value: String(schoolClass.activeFundraisersCount),
            },
          ]}
        />
        <TreasurerAccount treasurer={treasurer} onChanged={onChanged} />
      </DialogContent>
    </Dialog>
  );
}
