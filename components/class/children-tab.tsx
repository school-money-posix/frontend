import { useState } from "react";
import { RemoveChildDialog } from "@/components/class/remove-child-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UserAvatar } from "@/components/user-avatar";
import { formatDate } from "@/lib/date";
import type { ClassChild } from "@/types/class";

const INITIAL_COUNT = 6;

export function ChildrenTab({
  items,
  classId,
  classTitle,
  isTreasurer,
  onChanged,
}: {
  items: ClassChild[];
  classId: number;
  classTitle: string;
  isTreasurer: boolean;
  onChanged: () => void;
}) {
  const [showAll, setShowAll] = useState(false);

  if (items.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        No children in this class yet.
      </p>
    );
  }

  const visible = showAll ? items : items.slice(0, INITIAL_COUNT);
  const hidden = items.length - visible.length;

  return (
    <div className="flex flex-col gap-3">
      <Card className="py-0">
        <Table>
          <TableHeader className="bg-muted text-xs">
            <TableRow>
              <TableHead className="h-8 pl-4 text-muted-foreground">
                Child
              </TableHead>
              <TableHead className="h-8 text-muted-foreground max-md:hidden">
                Parents
              </TableHead>
              <TableHead className="h-8 text-muted-foreground">
                In class since
              </TableHead>
              {isTreasurer && (
                <TableHead className="h-8 pr-4 text-right text-muted-foreground">
                  Actions
                </TableHead>
              )}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((child) => (
              <TableRow key={child.id} className="h-14">
                <TableCell className="pl-4">
                  <div className="flex items-center gap-3">
                    <UserAvatar person={child} size="sm" />
                    <span className="font-medium">
                      {child.firstName} {child.lastName}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="max-md:hidden">
                  {child.parents
                    .map((parent) => `${parent.firstName} ${parent.lastName}`)
                    .join(", ")}
                </TableCell>
                <TableCell>
                  {child.joinedAt ? formatDate(child.joinedAt) : "—"}
                </TableCell>
                {isTreasurer && (
                  <TableCell className="pr-4 text-right">
                    <RemoveChildDialog
                      classId={classId}
                      classTitle={classTitle}
                      child={child}
                      onRemoved={onChanged}
                    />
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      {hidden > 0 && (
        <Button
          type="button"
          variant="ghost"
          onClick={() => setShowAll(true)}
          className="self-center text-muted-foreground"
        >
          + {hidden} more {hidden === 1 ? "child" : "children"}
        </Button>
      )}
    </div>
  );
}
