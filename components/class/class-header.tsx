import { PlusIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { DownloadReportButton } from "@/components/download-report-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ClassDetails } from "@/types/class";

export function ClassHeader({ details }: { details: ClassDetails }) {
  const treasurer = details.isTreasurer
    ? "you are the treasurer"
    : `treasurer: ${details.treasurer.firstName} ${details.treasurer.lastName}`;

  return (
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex flex-col gap-1">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <Link href="/classes" className="hover:underline">
            Classes
          </Link>
          <span aria-hidden> / </span>
          <span>{details.name}</span>
        </nav>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="text-2xl font-semibold wrap-anywhere">
            Class {details.name}
          </h1>
          {details.isBlocked && <Badge variant="destructive">Blocked</Badge>}
        </div>
        <p className="text-sm text-muted-foreground">
          {details.school} · {treasurer}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <DownloadReportButton
          path={`/classes/${details.id}/report`}
          label="Download class report"
        />
        {details.isTreasurer && !details.isBlocked && (
          <Button asChild className="px-4">
            <Link href={`/classes/${details.id}/fundraisers/new`}>
              <PlusIcon />
              Create fundraiser
            </Link>
          </Button>
        )}
      </div>
    </header>
  );
}
