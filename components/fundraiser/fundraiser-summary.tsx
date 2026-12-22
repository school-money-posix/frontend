import { ShieldCheckIcon } from "@phosphor-icons/react";
import { Card } from "@/components/ui/card";
import { formatCoinsToAmount } from "@/lib/amount";
import { countDaysInclusive } from "@/lib/date";

export function FundraiserSummary({
  className,
  childrenCount,
  amountPerChild,
  startDate,
  endDate,
}: {
  className: string;
  childrenCount: number;
  amountPerChild: number | null;
  startDate: string;
  endDate: string;
}) {
  const days = countDaysInclusive(startDate, endDate);
  const target =
    amountPerChild === null ? null : amountPerChild * childrenCount;

  return (
    <Card className="gap-4 px-6">
      <h2 className="text-base font-medium">Summary</h2>
      <dl className="flex flex-col gap-3 text-sm">
        <Row label="Class" value={className} />
        <Row label="Children in class" value={String(childrenCount)} />
        <Row
          label="Amount per child"
          value={
            amountPerChild === null ? "—" : formatCoinsToAmount(amountPerChild)
          }
        />
        <Row
          label="Duration"
          value={days === null ? "—" : `${days} ${days === 1 ? "day" : "days"}`}
        />
      </dl>
      <div className="flex items-center justify-between gap-2 border-t pt-4">
        <span className="text-sm font-medium">Fundraiser goal</span>
        <span className="text-2xl font-semibold">
          {target === null ? "—" : formatCoinsToAmount(target)}
        </span>
      </div>
      <p className="flex gap-3 rounded-md bg-muted p-3 text-xs text-muted-foreground">
        <ShieldCheckIcon className="mt-0.5 size-4 shrink-0" />
        The money goes to a separate fundraiser account. When the fundraiser is
        closed, any surplus is returned to the payers.
      </p>
    </Card>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  );
}
