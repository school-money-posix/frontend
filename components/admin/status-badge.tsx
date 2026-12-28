import { Badge } from "@/components/ui/badge";
import type { AdminStatus } from "@/types/admin";

const STATUSES = {
  active: { label: "Active", variant: "success" },
  blocked: { label: "Blocked", variant: "destructive" },
} as const;

export function StatusBadge({ status }: { status: AdminStatus }) {
  const { label, variant } = STATUSES[status];

  return <Badge variant={variant}>{label}</Badge>;
}
