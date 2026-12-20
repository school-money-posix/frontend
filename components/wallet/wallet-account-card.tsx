import { CopyIcon } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatIban } from "@/lib/iban";

export function WalletAccountCard({ iban }: { iban: string }) {
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(iban);
      toast.success("Account number copied");
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <Card className="[--card-spacing:--spacing(5)]">
      <CardContent>
        <h2 className="font-medium text-muted-foreground">
          Wallet account number
        </h2>
        <div className="flex items-center gap-2">
          <p className="min-w-0 flex-1 text-base font-medium">
            {formatIban(iban)}
          </p>
          <Button variant="ghost" size="sm" onClick={handleCopy}>
            <CopyIcon />
            Copy
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          Send a bank transfer to this number to top up your wallet.
        </p>
      </CardContent>
    </Card>
  );
}
