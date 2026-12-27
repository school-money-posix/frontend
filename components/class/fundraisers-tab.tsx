import { CaretRightIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { FundraiserLogo } from "@/components/fundraiser/fundraiser-logo";
import { FundraiserStatusBadge } from "@/components/fundraiser/fundraiser-status-badge";
import { ProgressBar } from "@/components/progress-bar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { ClassFundraisers } from "@/hooks/use-class-fundraisers";
import { formatCoinsToAmount } from "@/lib/amount";
import { formatDateRange } from "@/lib/date";
import {
  countPaidChildren,
  getAmountDue,
  getFundraiserStatus,
} from "@/lib/fundraiser";
import type { FundraiserDetails } from "@/types/fundraiser";

export function FundraisersTab({
  fundraisers,
  myChildIds,
}: {
  fundraisers: ClassFundraisers | undefined;
  myChildIds: Set<number>;
}) {
  if (!fundraisers) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        Loading fundraisers…
      </p>
    );
  }
  if (fundraisers.status === "error") {
    return (
      <p role="alert" className="py-10 text-center text-sm text-destructive">
        Something went wrong. Please try again.
      </p>
    );
  }
  if (fundraisers.fundraisers.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        No fundraisers in this class yet.
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-4">
      {fundraisers.fundraisers.map((fundraiser) => (
        <li key={fundraiser.id}>
          <FundraiserCard fundraiser={fundraiser} myChildIds={myChildIds} />
        </li>
      ))}
    </ul>
  );
}

function FundraiserCard({
  fundraiser,
  myChildIds,
}: {
  fundraiser: FundraiserDetails;
  myChildIds: Set<number>;
}) {
  const { children, amountPerChild } = fundraiser;
  const status = getFundraiserStatus(fundraiser);
  const paidCount = countPaidChildren(children);
  const myChildren = children.filter((child) => myChildIds.has(child.id));

  return (
    <Link
      href={`/fundraisers/${fundraiser.id}`}
      className="block rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Card className="gap-4 px-6 transition-colors hover:bg-muted/50">
        <div className="flex items-center gap-4">
          <FundraiserLogo url={fundraiser.logoUrl} />
          <div className="flex min-w-0 flex-1 gap-2 max-sm:flex-col sm:items-center sm:gap-4">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <h3 className="text-base font-medium wrap-anywhere">
                {fundraiser.goal}
              </h3>
              <p className="text-muted-foreground">
                {formatDateRange(fundraiser.startDate, fundraiser.endDate)} ·{" "}
                {formatCoinsToAmount(amountPerChild)} per child
              </p>
            </div>
            {status === "open" ? (
              <div className="flex flex-wrap justify-end gap-2 max-sm:hidden">
                {myChildren.map((child) => (
                  <Badge
                    key={child.id}
                    variant={child.status === "paid" ? "success" : "warning"}
                  >
                    {child.firstName}:{" "}
                    {child.status === "paid"
                      ? "paid"
                      : `${formatCoinsToAmount(getAmountDue(child, amountPerChild))} to pay`}
                  </Badge>
                ))}
              </div>
            ) : (
              <FundraiserStatusBadge status={status} />
            )}
          </div>
          <CaretRightIcon className="size-4 shrink-0 text-muted-foreground" />
        </div>
        <div className="flex items-center gap-4">
          <ProgressBar
            value={paidCount}
            max={children.length}
            label="Children paid"
            className="flex-1"
          />
          <span className="text-xs whitespace-nowrap text-muted-foreground">
            {paidCount}/{children.length} children paid
          </span>
        </div>
      </Card>
    </Link>
  );
}
