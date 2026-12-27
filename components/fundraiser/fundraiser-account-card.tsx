import { CopyIbanButton } from "@/components/copy-iban-button";
import { PayoutDialog } from "@/components/fundraiser/payout-dialog";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatCoinsToAmount, formatCoinsToSignedAmount } from "@/lib/amount";
import { formatIban } from "@/lib/iban";
import type { Fundraiser, Invoice } from "@/types/fundraiser";

export function FundraiserAccountCard({
  fundraiser,
  lastInvoice,
  canPayOut,
  onChanged,
}: {
  fundraiser: Fundraiser;
  lastInvoice?: Invoice;
  canPayOut: boolean;
  onChanged: () => void;
}) {
  return (
    <Card className="gap-4 px-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-medium">Fundraiser account</h2>
        <Badge variant="outline">Treasurer</Badge>
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-xs text-muted-foreground">Balance</span>
        <span className="text-3xl font-semibold">
          {formatCoinsToAmount(fundraiser.balance)}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2 rounded-lg bg-muted py-1 pr-1 pl-3">
        <span className="font-medium wrap-anywhere">
          {formatIban(fundraiser.iban)}
        </span>
        <CopyIbanButton iban={fundraiser.iban} />
      </div>
      <dl className="flex flex-col gap-3">
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground">Payments</dt>
          <dd className="font-medium text-accent-foreground">
            {formatCoinsToSignedAmount(fundraiser.collectedAmount)}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-muted-foreground">Payouts</dt>
          <dd className="font-medium">
            {formatCoinsToSignedAmount(-fundraiser.paidOutAmount)}
          </dd>
        </div>
      </dl>
      {canPayOut && (
        <PayoutDialog
          fundraiser={fundraiser}
          lastInvoice={lastInvoice}
          onChanged={onChanged}
        />
      )}
    </Card>
  );
}
