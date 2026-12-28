import { CheckIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { UserAvatar } from "@/components/user-avatar";
import { useRequest } from "@/hooks/use-request";
import { CLASS_BLOCKED } from "@/lib/class";
import { formatDate } from "@/lib/date";
import type { JoinRequest } from "@/types/class";

export function JoinRequestsCard({
  classId,
  requests,
  onChanged,
}: {
  classId: number;
  requests: JoinRequest[];
  onChanged: () => void;
}) {
  const request = useRequest();
  const [busyChildId, setBusyChildId] = useState<number | null>(null);

  const decide = async (join: JoinRequest, approve: boolean) => {
    setBusyChildId(join.child.id);
    const path = `/classes/${classId}/join-requests/${join.child.id}`;
    try {
      if (approve) {
        await request("POST", `${path}/approve`);
      } else {
        await request("DELETE", path);
      }
      toast.success(
        approve
          ? `${join.child.firstName} joined the class`
          : "Request rejected",
      );
      onChanged();
    } catch (error) {
      if (error instanceof Response && error.status === 409) {
        toast.error(CLASS_BLOCKED);
        onChanged();
        return;
      }
      toast.error("Something went wrong. Please try again.");
    } finally {
      setBusyChildId(null);
    }
  };

  return (
    <Card className="gap-4 px-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-medium">Join requests</h2>
        {requests.length > 0 && (
          <Badge variant="warning">{requests.length} pending</Badge>
        )}
      </div>
      {requests.length === 0 ? (
        <p className="text-sm text-muted-foreground">No pending requests.</p>
      ) : (
        <ul className="flex flex-col divide-y">
          {requests.map((join) => (
            <li
              key={join.child.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 items-center gap-3">
                <UserAvatar person={join.child} size="lg" />
                <div className="flex min-w-0 flex-col">
                  <p className="truncate font-medium">
                    {join.child.firstName} {join.child.lastName}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    requested by {join.requestedBy.firstName}{" "}
                    {join.requestedBy.lastName} · {formatDate(join.requestedAt)}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={busyChildId !== null}
                  onClick={() => decide(join, false)}
                  className="px-4"
                >
                  Reject
                </Button>
                <Button
                  type="button"
                  disabled={busyChildId !== null}
                  onClick={() => decide(join, true)}
                  className="px-4"
                >
                  <CheckIcon />
                  Approve
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
