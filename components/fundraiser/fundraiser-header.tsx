import { PencilSimpleIcon, WalletIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { DownloadReportButton } from "@/components/download-report-button";
import { CloseFundraiserDialog } from "@/components/fundraiser/close-fundraiser-dialog";
import { FundraiserLogo } from "@/components/fundraiser/fundraiser-logo";
import { FundraiserStatusBadge } from "@/components/fundraiser/fundraiser-status-badge";
import { Button } from "@/components/ui/button";
import { formatCoinsToAmount } from "@/lib/amount";
import { formatDateRange } from "@/lib/date";
import type { Fundraiser, FundraiserStatus } from "@/types/fundraiser";

export function FundraiserHeader({
  fundraiser,
  status,
  canPay,
  onPay,
  onChanged,
}: {
  fundraiser: Fundraiser;
  status: FundraiserStatus;
  canPay: boolean;
  onPay: () => void;
  onChanged: () => void;
}) {
  const isOpen = status === "open";
  const details = [
    `Class ${fundraiser.class.name}`,
    formatDateRange(fundraiser.startDate, fundraiser.endDate),
    `${formatCoinsToAmount(fundraiser.amountPerChild)} per child`,
    ...(fundraiser.isTreasurer ? ["you are the treasurer"] : []),
  ];

  return (
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex min-w-0 items-start gap-4">
        <FundraiserLogo url={fundraiser.logoUrl} className="size-14" />
        <div className="flex min-w-0 flex-col gap-1">
          <nav
            aria-label="Breadcrumb"
            className="text-sm text-muted-foreground"
          >
            <Link href="/classes" className="hover:underline">
              Classes
            </Link>
            <span aria-hidden> / </span>
            <Link
              href={`/classes/${fundraiser.class.id}`}
              className="hover:underline"
            >
              {fundraiser.class.name}
            </Link>
            <span aria-hidden> / </span>
            <span>{fundraiser.goal}</span>
          </nav>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="text-2xl font-semibold wrap-anywhere">
              {fundraiser.goal}
            </h1>
            <FundraiserStatusBadge status={status} />
          </div>
          <p className="text-sm text-muted-foreground">{details.join(" · ")}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <DownloadReportButton path={`/fundraisers/${fundraiser.id}/report`} />
        {isOpen && fundraiser.isTreasurer && (
          <>
            <Button asChild variant="outline" className="px-4">
              <Link href={`/fundraisers/${fundraiser.id}/edit`}>
                <PencilSimpleIcon />
                Edit
              </Link>
            </Button>
            <CloseFundraiserDialog
              fundraiser={fundraiser}
              onChanged={onChanged}
            />
          </>
        )}
        {isOpen && (
          <Button disabled={!canPay} onClick={onPay} className="px-4">
            <WalletIcon />
            Pay
          </Button>
        )}
      </div>
    </header>
  );
}
