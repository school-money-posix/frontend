import { ClassAvatar } from "@/components/admin/class-avatar";
import { ClassBlockDialog } from "@/components/admin/class-block-dialog";
import { ClassDetailsDialog } from "@/components/admin/class-details-dialog";
import { StatusBadge } from "@/components/admin/status-badge";
import { TableCell, TableRow } from "@/components/ui/table";
import type { AdminClass } from "@/types/admin";

export function ClassRow({
  schoolClass,
  onChanged,
}: {
  schoolClass: AdminClass;
  onChanged: () => void;
}) {
  const { treasurer } = schoolClass;
  const treasurerName = `${treasurer.firstName} ${treasurer.lastName}`;
  const statusBadge = <StatusBadge status={schoolClass.status} />;

  return (
    <TableRow>
      <TableCell className="py-3 pl-4 whitespace-normal">
        <div className="flex items-center gap-3">
          <ClassAvatar name={schoolClass.name} />
          <div className="flex min-w-0 flex-col">
            <span className="font-medium wrap-anywhere">
              Class {schoolClass.name}
            </span>
            <span className="text-xs text-muted-foreground wrap-anywhere">
              {schoolClass.school}
            </span>
            <div className="mt-1 flex flex-col gap-1 lg:hidden">
              <span className="text-xs wrap-anywhere">{treasurerName}</span>
              {statusBadge}
            </div>
          </div>
        </div>
      </TableCell>
      <TableCell className="whitespace-normal max-lg:hidden">
        <div className="flex flex-col">
          <span className="font-medium wrap-anywhere">{treasurerName}</span>
          <span className="text-xs text-muted-foreground wrap-anywhere">
            {treasurer.email}
          </span>
        </div>
      </TableCell>
      <TableCell className="max-xl:hidden">
        {schoolClass.childrenCount}
      </TableCell>
      <TableCell className="max-xl:hidden">
        {schoolClass.activeFundraisersCount}
      </TableCell>
      <TableCell className="max-lg:hidden">{statusBadge}</TableCell>
      <TableCell className="pr-4">
        <div className="flex items-center justify-end gap-2 max-lg:flex-col max-lg:items-end">
          <ClassDetailsDialog schoolClass={schoolClass} onChanged={onChanged} />
          <ClassBlockDialog schoolClass={schoolClass} onChanged={onChanged} />
        </div>
      </TableCell>
    </TableRow>
  );
}
