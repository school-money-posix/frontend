"use client";

import { LoadingScreen } from "@/components/loading-screen";
import { BalanceCard } from "@/components/wallet/balance-card";
import { PayoutAccountCard } from "@/components/wallet/payout-account-card";
import { WalletAccountCard } from "@/components/wallet/wallet-account-card";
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
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Wallet</h1>
        <p className="text-sm text-muted-foreground">
          Money for paying into class fundraisers.
        </p>
      </header>
      {wallet ? (
        <div className="grid gap-4 xl:grid-cols-3">
          <BalanceCard balance={wallet.balance} />
          <WalletAccountCard iban={wallet.iban} />
          <PayoutAccountCard user={user} />
        </div>
      ) : (
        <p role="alert" className="text-sm text-destructive">
          Something went wrong. Please try again.
        </p>
      )}
    </main>
  );
}
