"use client";

import { ProhibitIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { RemoveChildDialog } from "@/components/class/remove-child-dialog";
import { DownloadReportButton } from "@/components/download-report-button";
import { PaymentStatusBadge } from "@/components/fundraiser/payment-status-badge";
import { MessageButton } from "@/components/message-button";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UserAvatar } from "@/components/user-avatar";
import type { ClassFundraisers } from "@/hooks/use-class-fundraisers";
import { formatCoinsToAmount } from "@/lib/amount";
import { formatDate } from "@/lib/date";
import { getAmountDue } from "@/lib/fundraiser";
import { cn } from "@/lib/utils";
import type { ClassChild, ClassDetails } from "@/types/class";

export function ChildDetailsDialog({
  child,
  classDetails,
  fundraisers,
  userId,
  onClose,
  onRemoved,
}: {
  child: ClassChild | null;
  classDetails: ClassDetails;
  fundraisers: ClassFundraisers | undefined;
  userId: number;
  onClose: () => void;
  onRemoved: () => void;
}) {
  return (
    <Dialog open={child !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        {child && (
          <ChildDetails
            child={child}
            classDetails={classDetails}
            fundraisers={fundraisers}
            userId={userId}
            onClose={onClose}
            onRemoved={onRemoved}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function ChildDetails({
  child,
  classDetails,
  fundraisers,
  userId,
  onClose,
  onRemoved,
}: {
  child: ClassChild;
  classDetails: ClassDetails;
  fundraisers: ClassFundraisers | undefined;
  userId: number;
  onClose: () => void;
  onRemoved: () => void;
}) {
  const canDownloadReport =
    classDetails.isTreasurer || child.parents.some(({ id }) => id === userId);
  const canRemove = classDetails.isTreasurer && !classDetails.isBlocked;
  const payments =
    fundraisers?.status === "ready"
      ? fundraisers.fundraisers.flatMap((fundraiser) => {
          const payment = fundraiser.children.find(({ id }) => id === child.id);
          return payment ? [{ fundraiser, payment }] : [];
        })
      : null;
  const arrears = payments
    ?.filter(({ fundraiser }) => !fundraiser.closedAt)
    .reduce(
      (sum, { fundraiser, payment }) =>
        sum + getAmountDue(payment, fundraiser.amountPerChild),
      0,
    );

  return (
    <>
      <DialogHeader>
        <DialogTitle className="text-base">
          {child.firstName} {child.lastName}
        </DialogTitle>
        <DialogDescription>
          Class {classDetails.name} · {classDetails.school}
        </DialogDescription>
      </DialogHeader>
      <div className="flex items-center gap-4 rounded-lg bg-muted p-4">
        <UserAvatar person={child} size="xl" />
        <dl className="grid flex-1 gap-3 sm:grid-cols-3">
          <Fact label="Date of birth" value={formatDate(child.birthDate)} />
          <Fact
            label="In class since"
            value={child.joinedAt ? formatDate(child.joinedAt) : "—"}
          />
          <Fact
            label="Arrears"
            value={arrears === undefined ? "—" : formatCoinsToAmount(arrears)}
            className={arrears ? "text-warning-foreground" : undefined}
          />
        </dl>
      </div>
      <section className="flex flex-col gap-2">
        <h3 className="font-medium">Parents</h3>
        <ul className="divide-y rounded-lg border">
          {child.parents.map((parent) => {
            const name = `${parent.firstName} ${parent.lastName}`;
            return (
              <li key={parent.id} className="flex items-center gap-3 p-3">
                <UserAvatar person={parent} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="font-medium">{name}</span>
                  <span className="text-xs text-muted-foreground wrap-anywhere">
                    {parent.email}
                  </span>
                </div>
                {parent.id !== userId && (
                  <MessageButton userId={parent.id} name={name} />
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="font-medium">Fundraisers</h3>
        {payments === null ? (
          <p className="text-muted-foreground">
            {fundraisers
              ? "Couldn't load fundraisers."
              : "Loading fundraisers…"}
          </p>
        ) : payments.length === 0 ? (
          <p className="text-muted-foreground">
            No fundraisers in this class yet.
          </p>
        ) : (
          <ul className="divide-y rounded-lg border">
            {payments.map(({ fundraiser, payment }) => (
              <li key={fundraiser.id} className="flex items-center gap-3 p-3">
                <Link
                  href={`/fundraisers/${fundraiser.id}`}
                  className="min-w-0 flex-1 wrap-anywhere hover:underline"
                >
                  {fundraiser.goal}
                </Link>
                <span className="whitespace-nowrap text-muted-foreground">
                  {formatCoinsToAmount(payment.paidAmount)} /{" "}
                  {formatCoinsToAmount(fundraiser.amountPerChild)}
                </span>
                <PaymentStatusBadge status={payment.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
      <DialogFooter className={cn(canRemove && "sm:justify-between")}>
        {canRemove && (
          <RemoveChildDialog
            classId={classDetails.id}
            classTitle={classDetails.name}
            child={child}
            trigger={
              <Button variant="ghost" className="px-4">
                <ProhibitIcon />
                Remove from class
              </Button>
            }
            onRemoved={onRemoved}
          />
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row">
          {canDownloadReport && (
            <DownloadReportButton path={`/children/${child.id}/report`} />
          )}
          <Button type="button" onClick={onClose} className="px-4">
            Close
          </Button>
        </div>
      </DialogFooter>
    </>
  );
}

function Fact({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn("font-medium", className)}>{value}</dd>
    </div>
  );
}
