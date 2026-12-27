"use client";

import { notFound } from "next/navigation";
import { useState } from "react";
import { ChildrenPaymentsCard } from "@/components/fundraiser/children-payments-card";
import { ClosedBanner } from "@/components/fundraiser/closed-banner";
import { DescriptionCard } from "@/components/fundraiser/description-card";
import { FundraiserAccountCard } from "@/components/fundraiser/fundraiser-account-card";
import { FundraiserHeader } from "@/components/fundraiser/fundraiser-header";
import { InvoicesCard } from "@/components/fundraiser/invoices-card";
import { PayDialog } from "@/components/fundraiser/pay-dialog";
import { PaymentHistoryCard } from "@/components/fundraiser/payment-history-card";
import { ProgressCard } from "@/components/fundraiser/progress-card";
import { LoadingScreen } from "@/components/loading-screen";
import { useUser } from "@/contexts/userContext";
import { useWallet } from "@/contexts/walletContext";
import { useFundraiser } from "@/hooks/use-fundraiser";
import {
  getAmountDue,
  getFundraiserStatus,
  sumAmounts,
  sumPaidByUser,
} from "@/lib/fundraiser";
import { cn } from "@/lib/utils";
import type { PayableChild } from "@/types/fundraiser";

export function FundraiserView({ fundraiserId }: { fundraiserId: number }) {
  const { user } = useUser();
  const { refresh: refreshWallet } = useWallet();
  const { state, reload } = useFundraiser(fundraiserId);
  const [payment, setPayment] = useState<{ childId: number | null }>();

  if (!state || !user) {
    return <LoadingScreen />;
  }
  if (state.status === "not-found") {
    notFound();
  }
  if (state.status === "error") {
    return (
      <p role="alert" className="p-10 text-sm text-destructive">
        Something went wrong. Please try again.
      </p>
    );
  }
  const { fundraiser, payouts, invoices, classChildren } = state.data;
  const status = getFundraiserStatus(fundraiser);
  const isOpen = status === "open";
  const isClosed = status === "closed";
  const payments = state.data.payments.filter(
    (payment) => !payment.isClosingRefund,
  );
  const closingRefunds = state.data.payments.filter(
    (payment) => payment.isClosingRefund,
  );
  const parentsByChild = new Map(
    classChildren.map((child) => [child.id, child.parents]),
  );
  const items: PayableChild[] = fundraiser.children
    .map((child) => {
      const parents = parentsByChild.get(child.id) ?? [];
      return {
        ...child,
        parents,
        isMine: parents.some((parent) => parent.id === user.id),
        amountDue:
          isClosed || child.hasLeft
            ? 0
            : getAmountDue(child, fundraiser.amountPerChild),
      };
    })
    .sort((a, b) => Number(b.isMine) - Number(a.isMine));

  const afterChange = () => {
    reload();
    refreshWallet();
  };

  return (
    <main className="flex flex-1 flex-col gap-6 p-4 md:px-10 md:py-8">
      <FundraiserHeader
        fundraiser={fundraiser}
        status={status}
        canPay={items.some((child) => child.amountDue > 0)}
        onPay={() => setPayment({ childId: null })}
        onChanged={afterChange}
      />
      {fundraiser.closedAt && (
        <ClosedBanner
          closedAt={fundraiser.closedAt}
          surplus={-sumAmounts(closingRefunds)}
        />
      )}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-6">
          <DescriptionCard fundraiser={fundraiser} />
          <ChildrenPaymentsCard
            items={items}
            isClosed={isClosed}
            canPay={isOpen}
            onPay={(childId) => setPayment({ childId })}
          />
          <PaymentHistoryCard
            fundraiser={fundraiser}
            payments={payments}
            payouts={payouts}
            closingRefunds={closingRefunds}
            userId={user.id}
            canWithdraw={isOpen && fundraiser.paidOutAmount === 0}
            onWithdrawn={afterChange}
          />
        </div>
        <div
          className={cn(
            "flex flex-col gap-6",
            !isClosed && "max-xl:order-first",
          )}
        >
          {fundraiser.isTreasurer && !isClosed && (
            <FundraiserAccountCard
              fundraiser={fundraiser}
              lastInvoice={invoices[0]}
              canPayOut={isOpen}
              onChanged={afterChange}
            />
          )}
          {!isClosed && (
            <ProgressCard
              fundraiser={fundraiser}
              items={items}
              paidByMe={sumPaidByUser(payments, user.id)}
            />
          )}
          <InvoicesCard
            fundraiserId={fundraiser.id}
            invoices={invoices}
            canAdd={isOpen && fundraiser.isTreasurer}
            onChanged={afterChange}
          />
        </div>
      </div>
      <PayDialog
        open={payment !== undefined}
        onOpenChange={(open) => !open && setPayment(undefined)}
        fundraiser={fundraiser}
        items={items}
        initialChildId={payment?.childId ?? null}
        onPaid={afterChange}
      />
    </main>
  );
}
