import { CaretRightIcon, GraduationCapIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { UserAvatar } from "@/components/user-avatar";
import type { ClassSummary } from "@/types/class/list";

export function ClassCard({ item }: { item: ClassSummary }) {
  const isAwaitingApproval =
    !item.isTreasurer &&
    item.myChildren.length > 0 &&
    item.myChildren.every((child) => child.status === "pending");
  const childNames = item.myChildren.map((child) => child.firstName).join(", ");

  return (
    <Link
      href={`/classes/${item.id}`}
      className="rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <Card className="h-full gap-4 px-6 transition-colors hover:bg-muted/40">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
            <GraduationCapIcon className="size-5" />
          </div>
          <div className="flex min-w-0 flex-1 flex-col">
            <h2 className="truncate text-base font-medium">
              Class {item.name}
            </h2>
            <p className="truncate text-sm text-muted-foreground">
              {item.school}
            </p>
          </div>
          <CaretRightIcon className="size-4 shrink-0 text-muted-foreground" />
        </div>
        <div className="flex flex-wrap gap-2 empty:hidden">
          {item.isTreasurer && <Badge>You are the treasurer</Badge>}
          {isAwaitingApproval && (
            <Badge variant="warning">Awaiting approval</Badge>
          )}
          {item.isBlocked && <Badge variant="destructive">Blocked</Badge>}
        </div>
        <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
          {item.myChildren.length > 0 ? (
            <div className="flex min-w-0 items-center gap-2">
              <UserAvatar person={item.myChildren[0]} size="sm" />
              <span className="truncate">
                {item.myChildren.length === 1 ? "My child" : "My children"}:{" "}
                {childNames}
              </span>
            </div>
          ) : (
            <span />
          )}
          <span className="shrink-0">
            {item.childrenCount}{" "}
            {item.childrenCount === 1 ? "child" : "children"}
          </span>
        </div>
      </Card>
    </Link>
  );
}
