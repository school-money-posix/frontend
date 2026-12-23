import { CalendarBlankIcon, CoinsIcon, UsersIcon } from "@phosphor-icons/react";
import { Card } from "@/components/ui/card";
import { formatCoinsToAmount } from "@/lib/amount";
import { formatDateRange } from "@/lib/date";
import type { Fundraiser } from "@/types/fundraiser";

export function DescriptionCard({ fundraiser }: { fundraiser: Fundraiser }) {
  const facts = [
    {
      Icon: CalendarBlankIcon,
      text: `Dates: ${formatDateRange(fundraiser.startDate, fundraiser.endDate)}`,
    },
    {
      Icon: CoinsIcon,
      text: `${formatCoinsToAmount(fundraiser.amountPerChild)} per child`,
    },
    {
      Icon: UsersIcon,
      text: `${fundraiser.childrenCount} ${fundraiser.childrenCount === 1 ? "child" : "children"} in class`,
    },
  ];

  return (
    <Card className="gap-4 px-6">
      <h2 className="text-base font-medium">Description</h2>
      <p className="whitespace-pre-line text-muted-foreground wrap-anywhere">
        {fundraiser.description}
      </p>
      <ul className="flex flex-wrap gap-x-6 gap-y-2">
        {facts.map(({ Icon, text }) => (
          <li key={text} className="flex items-center gap-2">
            <Icon className="size-4 text-muted-foreground" />
            {text}
          </li>
        ))}
      </ul>
    </Card>
  );
}
