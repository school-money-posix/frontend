import { Badge } from "@/components/ui/badge";
import type { PaymentStatus } from "@/types/fundraiser";

const STATUSES = {
  paid: { label: "Paid", variant: "success" },
  partial: { label: "Partially paid", variant: "warning" },
  unpaid: { label: "Unpaid", variant: "destructive" },
} as const;

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const { label, variant } = STATUSES[status];

  return <Badge variant={variant}>{label}</Badge>;
}
