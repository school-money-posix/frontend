import { CaretRightIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { ChildDetailsDialog } from "@/components/class/child-details-dialog";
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
import type { ClassFundraisers } from "@/hooks/use-class-fundraisers";
import { formatDate } from "@/lib/date";
import { cn } from "@/lib/utils";
import type { ClassChild, ClassDetails } from "@/types/class";

const INITIAL_COUNT = 6;

export function ChildrenTab({
  items,
  classDetails,
  fundraisers,
  userId,
  onChanged,
}: {
  items: ClassChild[];
  classDetails: ClassDetails;
  fundraisers: ClassFundraisers | undefined;
  userId: number;
  onChanged: () => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const [selected, setSelected] = useState<ClassChild | null>(null);
  const { isTreasurer, isBlocked } = classDetails;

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
              <TableHead className="h-8 pr-4 text-right text-muted-foreground">
                {isTreasurer ? (
                  "Actions"
                ) : (
                  <span className="sr-only">Details</span>
                )}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((child) => (
              <TableRow
                key={child.id}
                onClick={isTreasurer ? undefined : () => setSelected(child)}
                className={cn("h-14", !isTreasurer && "cursor-pointer")}
              >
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
                <TableCell className="pr-4 text-right">
                  {isTreasurer ? (
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Details of ${child.firstName} ${child.lastName}`}
                        onClick={() => setSelected(child)}
                      >
                        Details
                      </Button>
                      {!isBlocked && (
                        <RemoveChildDialog
                          classId={classDetails.id}
                          classTitle={classDetails.name}
                          child={child}
                          onChanged={onChanged}
                        />
                      )}
                    </div>
                  ) : (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Details of ${child.firstName} ${child.lastName}`}
                      onClick={() => setSelected(child)}
                    >
                      <CaretRightIcon />
                    </Button>
                  )}
                </TableCell>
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
      <ChildDetailsDialog
        child={selected}
        classDetails={classDetails}
        fundraisers={fundraisers}
        userId={userId}
        onClose={() => setSelected(null)}
        onChanged={() => {
          setSelected(null);
          onChanged();
        }}
      />
    </div>
  );
}
