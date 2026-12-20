import { WalletIcon } from "@phosphor-icons/react";
import { Card, CardContent } from "@/components/ui/card";
import { formatCoinsToAmount } from "@/lib/amount";

export function BalanceCard({ balance }: { balance: number }) {
  return (
    <Card className="bg-primary text-primary-foreground ring-primary [--card-spacing:--spacing(5)]">
      <CardContent>
        <h2 className="flex items-center gap-2 font-medium">
          <WalletIcon className="size-4" />
          Wallet balance
        </h2>
        <p className="text-4xl font-bold">{formatCoinsToAmount(balance)}</p>
      </CardContent>
    </Card>
  );
}
