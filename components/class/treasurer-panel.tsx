import { CaretDownIcon, GearSixIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

export function TreasurerPanel({
  pendingCount,
  children,
}: {
  pendingCount: number;
  children: React.ReactNode;
}) {
  return (
    <Collapsible className="flex flex-col gap-4">
      <CollapsibleTrigger className="group flex items-center gap-3 rounded-xl border bg-card px-4 py-3 text-left text-sm shadow-xs transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50">
        <GearSixIcon className="size-5 shrink-0 text-muted-foreground" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-medium">Treasurer panel</span>
          <span className="text-xs text-muted-foreground max-sm:hidden">
            Class access code and join requests
          </span>
        </span>
        {pendingCount > 0 && (
          <Badge variant="warning" className="group-data-open:hidden">
            {pendingCount} pending
          </Badge>
        )}
        <CaretDownIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-data-open:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent className="grid items-start gap-4 lg:grid-cols-2">
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
}
