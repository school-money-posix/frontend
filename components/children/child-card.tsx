import { AddParentDialog } from "@/components/children/add-parent-dialog";
import { ChildDialog } from "@/components/children/child-dialog";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { UserAvatar } from "@/components/user-avatar";
import { formatDate } from "@/lib/date";
import type { Child, ChildClass } from "@/types/child";

export function ChildCard({
  child,
  onChanged,
}: {
  child: Child;
  onChanged: () => void;
}) {
  const parentNames = child.parents
    .map((parent) => `${parent.firstName} ${parent.lastName}`)
    .join(", ");

  return (
    <Card className="gap-4 max-md:[--card-spacing:--spacing(4)]">
      <CardHeader>
        <div className="flex items-center gap-3">
          <UserAvatar person={child} size="lg" />
          <div className="flex min-w-0 flex-col">
            <CardTitle>
              <h2 className="truncate">
                {child.firstName} {child.lastName}
              </h2>
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              born {formatDate(child.birthDate)}
            </p>
          </div>
        </div>
        <CardAction className="self-center">
          <ChildDialog child={child} onSaved={onChanged} />
        </CardAction>
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <dt className="text-xs text-muted-foreground">Class</dt>
            <dd className="flex flex-col items-start gap-1.5">
              <ClassStatus childClass={child.class} />
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-xs text-muted-foreground">Parents</dt>
            <dd>{parentNames}</dd>
          </div>
        </dl>
      </CardContent>
      <CardFooter className="gap-2">
        <AddParentDialog child={child} onAdded={onChanged} />
      </CardFooter>
    </Card>
  );
}

function ClassStatus({ childClass }: { childClass: ChildClass | null }) {
  if (!childClass) {
    return (
      <>
        <Badge variant="outline">No class</Badge>
        <p className="text-xs text-muted-foreground">Not in any class yet</p>
      </>
    );
  }

  const label = `${childClass.name} · ${childClass.school}`;
  const isPending = childClass.status === "pending";

  return (
    <>
      <Badge
        variant={isPending ? "warning" : "success"}
        title={label}
        className="max-w-full"
      >
        <span className="truncate">{label}</span>
      </Badge>
      {isPending && (
        <p className="text-xs text-muted-foreground">
          Waiting for treasurer approval
        </p>
      )}
    </>
  );
}
