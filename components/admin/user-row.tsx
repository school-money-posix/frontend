import { StatusBadge } from "@/components/admin/status-badge";
import { UserBlockDialog } from "@/components/admin/user-block-dialog";
import { UserDetailsDialog } from "@/components/admin/user-details-dialog";
import { UserAvatar } from "@/components/user-avatar";
import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/date";
import type { AdminUser } from "@/types/admin";

export function UserRow({
  user,
  onChanged,
}: {
  user: AdminUser;
  onChanged: () => void;
}) {
  const roleBadge =
    user.role === "treasurer" ? (
      <Badge variant="secondary">Treasurer</Badge>
    ) : (
      <Badge variant="outline">Parent</Badge>
    );
  const statusBadge = <StatusBadge status={user.status} />;

  return (
    <TableRow>
      <TableCell className="py-3 pl-4 whitespace-normal">
        <div className="flex items-center gap-3">
          <UserAvatar person={user} />
          <div className="flex min-w-0 flex-col">
            <span className="font-medium wrap-anywhere">
              {user.firstName} {user.lastName}
            </span>
            <span className="text-xs text-muted-foreground wrap-anywhere">
              {user.email}
            </span>
            <div className="mt-1 flex flex-wrap items-center gap-2 lg:hidden">
              {roleBadge}
              {statusBadge}
            </div>
          </div>
        </div>
      </TableCell>
      <TableCell className="max-lg:hidden">{roleBadge}</TableCell>
      <TableCell className="whitespace-normal max-xl:hidden">
        {user.classes.length > 0 ? (
          user.classes.join(", ")
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
      </TableCell>
      <TableCell className="text-muted-foreground max-xl:hidden">
        {formatDate(user.registeredAt)}
      </TableCell>
      <TableCell className="max-lg:hidden">{statusBadge}</TableCell>
      <TableCell className="pr-4">
        <div className="flex items-center justify-end gap-2 max-lg:flex-col max-lg:items-end">
          <UserDetailsDialog user={user} />
          <UserBlockDialog user={user} onChanged={onChanged} />
        </div>
      </TableCell>
    </TableRow>
  );
}
