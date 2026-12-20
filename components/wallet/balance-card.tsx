import { WalletIcon } from "@phosphor-icons/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCoinsToAmount } from "@/lib/amount";

export function BalanceCard({ balance }: { balance: number }) {
  return (
    <Card
      size="sm"
      className="gap-1 bg-primary text-primary-foreground ring-primary lg:max-xl:col-span-2"
    >
      <CardHeader className="min-h-6 items-center">
        <CardTitle>
          <h2 className="flex items-center gap-2">
            <WalletIcon className="size-4" />
            Wallet balance
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="min-h-8 justify-center">
        <p className="text-xl font-semibold">{formatCoinsToAmount(balance)}</p>
      </CardContent>
    </Card>
  );
}
