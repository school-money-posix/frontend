import { useWallet } from "@/contexts/walletContext";
import { formatCoinsToAmount } from "@/lib/amount";

export function SidebarWallet() {
  const { wallet } = useWallet();

  if (!wallet) {
    return null;
  }

  return (
    <div className="flex flex-col gap-1 rounded-lg border border-sidebar-border bg-background p-3 max-md:hidden">
      <span className="text-xs text-muted-foreground">Wallet balance</span>
      <span className="text-lg font-semibold">
        {formatCoinsToAmount(wallet.balance)}
      </span>
    </div>
  );
}
