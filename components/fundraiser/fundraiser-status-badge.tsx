import { Badge } from "@/components/ui/badge";
import type { FundraiserStatus } from "@/types/fundraiser";

const STATUSES = {
  open: { label: "Active", variant: "success" },
  closed: { label: "Closed", variant: "secondary" },
  blocked: { label: "Blocked", variant: "destructive" },
} as const;

export function FundraiserStatusBadge({
  status,
}: {
  status: FundraiserStatus;
}) {
  const { label, variant } = STATUSES[status];

  return <Badge variant={variant}>{label}</Badge>;
}
