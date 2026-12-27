"use client";

import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  CaretRightIcon,
  CoinsIcon,
  WalletIcon,
} from "@phosphor-icons/react";
import { useState } from "react";
import { PayoutFormFields } from "@/components/fundraiser/payout-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  useDialogLock,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useWallet } from "@/contexts/walletContext";
import { formatCoinsToAmount } from "@/lib/amount";
import type { Fundraiser, Invoice } from "@/types/fundraiser";
import {
  createPayoutSchema,
  createReturnSchema,
} from "@/types/fundraiser/forms";

export function PayoutDialog({
  fundraiser,
  lastInvoice,
  onChanged,
}: {
  fundraiser: Fundraiser;
  lastInvoice?: Invoice;
  onChanged: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const { balance, paidOutAmount } = fundraiser;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button disabled={balance === 0 && paidOutAmount === 0}>
          <ArrowUpRightIcon />
          Pay out / return
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">
            Pay out / return money
          </DialogTitle>
          <DialogDescription>
            Fundraiser account balance: {formatCoinsToAmount(balance)}. Parents
            see every operation in the fundraiser history.
          </DialogDescription>
        </DialogHeader>
        <PayoutTabs
          fundraiser={fundraiser}
          lastInvoice={lastInvoice}
          onChanged={onChanged}
          onClose={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function PayoutTabs({
  fundraiser,
  lastInvoice,
  onChanged,
  onClose,
}: {
  fundraiser: Fundraiser;
  lastInvoice?: Invoice;
  onChanged: () => void;
  onClose: () => void;
}) {
  const { wallet } = useWallet();
  const { isLocked } = useDialogLock();
  const { id, balance, paidOutAmount } = fundraiser;

  const payoutAmounts = [{ label: "Whole balance", amount: balance }];
  if (lastInvoice && lastInvoice.amount <= balance) {
    payoutAmounts.push({ label: "Last invoice", amount: lastInvoice.amount });
  }

  const fundraiserBox = (
    <BalanceBox label="Fundraiser account" balance={balance}>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground max-sm:hidden">
        <CoinsIcon className="size-4" />
      </span>
    </BalanceBox>
  );
  const walletBox = (
    <BalanceBox label="Your wallet" balance={wallet?.balance}>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground max-sm:hidden">
        <WalletIcon className="size-4" />
      </span>
    </BalanceBox>
  );

  return (
    <Tabs defaultValue={balance > 0 ? "payout" : "return"} className="gap-4">
      <div className="flex flex-col gap-2">
        <span id="payout-direction" className="text-sm font-medium">
          Direction
        </span>
        <TabsList aria-labelledby="payout-direction" className="w-full">
          <TabsTrigger
            value="payout"
            disabled={isLocked || balance === 0}
            className="max-sm:text-xs"
          >
            Pay out from account
          </TabsTrigger>
          <TabsTrigger
            value="return"
            disabled={isLocked || paidOutAmount === 0}
            className="max-sm:text-xs"
          >
            Return to account
          </TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="payout" className="flex flex-col gap-4">
        <div className="flex gap-3">
          {fundraiserBox}
          <CaretRightIcon className="size-4 shrink-0 self-center text-muted-foreground" />
          {walletBox}
        </div>
        <PayoutFormFields
          path={`/fundraisers/${id}/payouts`}
          schema={createPayoutSchema(balance)}
          quickAmounts={payoutAmounts}
          note="The money goes to your wallet right away. While any money is paid out, parents can't withdraw their payments."
          submitLabel="Pay out"
          SubmitIcon={ArrowUpRightIcon}
          successLabel="Paid out"
          notEnoughMoneyMessage="There isn't enough money in the fundraiser account"
          onChanged={onChanged}
          onClose={onClose}
        />
      </TabsContent>
      <TabsContent value="return" className="flex flex-col gap-4">
        <div className="flex gap-3">
          {walletBox}
          <CaretRightIcon className="size-4 shrink-0 self-center text-muted-foreground" />
          {fundraiserBox}
        </div>
        <PayoutFormFields
          path={`/fundraisers/${id}/returns`}
          schema={createReturnSchema({
            paidOutAmount,
            walletBalance: wallet?.balance ?? Number.MAX_SAFE_INTEGER,
          })}
          quickAmounts={[
            { label: "Everything paid out", amount: paidOutAmount },
          ]}
          note="The money is taken from your wallet right away. Once everything is returned, parents can withdraw their payments again."
          submitLabel="Return"
          SubmitIcon={ArrowDownLeftIcon}
          successLabel="Returned"
          notEnoughMoneyMessage="You don't have enough money in your wallet"
          onChanged={onChanged}
          onClose={onClose}
        />
      </TabsContent>
    </Tabs>
  );
}

function BalanceBox({
  label,
  balance,
  children,
}: {
  label: string;
  balance?: number;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border p-3">
      {children}
      <div className="flex min-w-0 flex-col">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="font-medium">
          {balance === undefined ? "—" : formatCoinsToAmount(balance)}
        </span>
      </div>
    </div>
  );
}
