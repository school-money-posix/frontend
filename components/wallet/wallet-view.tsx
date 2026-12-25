"use client";

import { PencilSimpleIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { InfoPopover } from "@/components/info-popover";
import { LoadingScreen } from "@/components/loading-screen";
import { Button } from "@/components/ui/button";
import { AccountCard } from "@/components/wallet/account-card";
import { BalanceCard } from "@/components/wallet/balance-card";
import { ExternalTransferDialog } from "@/components/wallet/external-transfer-dialog";
import { TopUpDialog } from "@/components/wallet/top-up-dialog";
import { TransactionHistory } from "@/components/wallet/transaction-history";
import { useUser } from "@/contexts/userContext";
import { useWallet } from "@/contexts/walletContext";

export function WalletView() {
  const { user } = useUser();
  const { wallet, hasError } = useWallet();

  if (!user) {
    return null;
  }

  if (!wallet && !hasError) {
    return <LoadingScreen />;
  }

  return (
    <main className="flex flex-1 flex-col gap-6 p-4 md:px-10 md:py-8">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">Wallet</h1>
          <p className="text-sm text-muted-foreground">
            Money for paying into class fundraisers.
          </p>
        </div>
        {wallet && (
          <div className="flex flex-wrap gap-2">
            <ExternalTransferDialog balance={wallet.balance} />
            <TopUpDialog />
          </div>
        )}
      </header>
      {wallet ? (
        <>
          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-[2fr_3fr_3fr]">
            <BalanceCard balance={wallet.balance} />
            <AccountCard
              title="Wallet account number"
              iban={wallet.iban}
              action={
                <InfoPopover>
                  Send a bank transfer to this number to top up your wallet.
                </InfoPopover>
              }
            />
            <AccountCard
              title="External account"
              iban={user.externalIban}
              action={
                <Button variant="ghost" size="xs" asChild>
                  <Link href="/profile">
                    <PencilSimpleIcon />
                    {user.externalIban ? "Change" : "Add"}
                  </Link>
                </Button>
              }
            />
          </div>
          <TransactionHistory />
        </>
      ) : (
        <p role="alert" className="text-sm text-destructive">
          Something went wrong. Please try again.
        </p>
      )}
    </main>
  );
}
