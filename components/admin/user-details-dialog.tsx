import { ArrowCounterClockwiseIcon, ProhibitIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { UserAvatar } from "@/components/user-avatar";
import { useResource } from "@/hooks/use-resource";
import { formatDate, formatDateTime } from "@/lib/date";
import { cn } from "@/lib/utils";
import type {
  AdminName,
  AdminUser,
  AdminUserDetails,
  BlockRecord,
} from "@/types/admin";

export function UserDetailsDialog({ user }: { user: AdminUser }) {
  const name = `${user.firstName} ${user.lastName}`;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" aria-label={`Details of ${name}`}>
          Details
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100svh-2rem)] grid-rows-[auto_minmax(0,1fr)] sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-base">User details</DialogTitle>
          <DialogDescription className="sr-only">
            Profile, classes, children and blocks of {name}.
          </DialogDescription>
        </DialogHeader>
        <UserDetails id={user.id} />
      </DialogContent>
    </Dialog>
  );
}

function UserDetails({ id }: { id: number }) {
  const loaded = useResource<AdminUserDetails>(`/admin/users/${id}`);

  if (!loaded) {
    return <p className="text-sm text-muted-foreground">Loading…</p>;
  }
  if (!loaded.data) {
    return (
      <p role="alert" className="text-sm text-destructive">
        {loaded.status === "not-found"
          ? "This user no longer exists."
          : "Something went wrong. Please try again."}
      </p>
    );
  }

  const details = loaded.data;
  return (
    <div className="flex min-h-0 flex-col gap-6">
      <div className="flex items-center gap-3">
        <UserAvatar person={details} size="lg" />
        <div className="flex min-w-0 flex-col gap-1">
          <span className="font-medium wrap-anywhere">
            {details.firstName} {details.lastName}
          </span>
          <span className="text-xs text-muted-foreground wrap-anywhere">
            {details.email}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {details.role === "treasurer" ? (
              <Badge variant="secondary">Treasurer</Badge>
            ) : (
              <Badge variant="outline">Parent</Badge>
            )}
            {details.status === "blocked" ? (
              <Badge variant="destructive">Blocked</Badge>
            ) : (
              <Badge variant="success">Active</Badge>
            )}
            <span className="text-xs text-muted-foreground">
              Registered {formatDate(details.registeredAt)}
            </span>
          </div>
        </div>
      </div>
      <Section
        title="Classes"
        isEmpty={details.classes.length === 0}
        empty="Not in any class"
      >
        {details.classes.map((c) => (
          <li key={c.id} className="flex items-center justify-between gap-3">
            <span className="wrap-anywhere">
              Class {c.name}
              <span className="text-muted-foreground"> · {c.school}</span>
            </span>
            {c.isTreasurer && <Badge variant="secondary">Treasurer</Badge>}
          </li>
        ))}
      </Section>
      <Section
        title="Children"
        isEmpty={details.children.length === 0}
        empty="No children added"
      >
        {details.children.map((child) => (
          <li
            key={child.id}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex min-w-0 items-center gap-2">
              <UserAvatar person={child} size="sm" />
              <span className="wrap-anywhere">
                {child.firstName} {child.lastName}
              </span>
            </div>
            {child.class ? (
              <span className="flex shrink-0 items-center gap-2 text-muted-foreground">
                Class {child.class.name}
                {child.class.status === "pending" && (
                  <Badge variant="warning">Awaiting approval</Badge>
                )}
              </span>
            ) : (
              <span className="shrink-0 text-muted-foreground">No class</span>
            )}
          </li>
        ))}
      </Section>
      <Section
        title="Block history"
        isEmpty={details.blocks.length === 0}
        empty="Never blocked"
        isScrollable
      >
        {details.blocks.map((block) => (
          <BlockItem key={block.id} block={block} />
        ))}
      </Section>
    </div>
  );
}

function Section({
  title,
  isEmpty,
  empty,
  isScrollable = false,
  children,
}: {
  title: string;
  isEmpty: boolean;
  empty: string;
  isScrollable?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        "flex flex-col gap-2",
        isScrollable ? "min-h-0 flex-1" : "shrink-0",
      )}
    >
      <h3 className="text-sm font-semibold">{title}</h3>
      {isEmpty ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul
          className={cn(
            "flex flex-col gap-2 text-sm",
            isScrollable && "min-h-0 overflow-y-auto",
          )}
        >
          {children}
        </ul>
      )}
    </section>
  );
}

function adminName(admin: AdminName) {
  return `${admin.firstName} ${admin.lastName}`;
}

function BlockItem({ block }: { block: BlockRecord }) {
  return (
    <li className="flex shrink-0 flex-col gap-2 rounded-lg border p-3">
      {block.unblockedAt && (
        <div className="flex flex-col gap-1 border-b pb-2">
          <span className="flex items-center gap-2 font-medium text-primary">
            <ArrowCounterClockwiseIcon className="size-4 shrink-0" />
            Unblocked {formatDateTime(block.unblockedAt)}
            {block.unblockedBy && ` by ${adminName(block.unblockedBy)}`}
          </span>
          {block.unblockReason && (
            <p className="pl-6 text-muted-foreground wrap-anywhere">
              {block.unblockReason}
            </p>
          )}
        </div>
      )}
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2 font-medium text-destructive">
            <ProhibitIcon className="size-4 shrink-0" />
            Blocked {formatDateTime(block.blockedAt)} by{" "}
            {adminName(block.blockedBy)}
          </span>
          {block.unblockedAt === null && (
            <Badge variant="destructive">Active</Badge>
          )}
        </div>
        <p className="pl-6 text-muted-foreground wrap-anywhere">
          {block.reason}
        </p>
      </div>
    </li>
  );
}
