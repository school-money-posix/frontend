import {
  ArrowCounterClockwiseIcon,
  ShieldWarningIcon,
} from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "sonner";
import { ReasonForm } from "@/components/admin/reason-form";
import { UserSummary } from "@/components/admin/user-summary";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useRequest } from "@/hooks/use-request";
import { formatDate } from "@/lib/date";
import type { AdminUser, CurrentBlock } from "@/types/admin";

export function UnblockUserDialog({
  user,
  block,
  onChanged,
}: {
  user: AdminUser;
  block: CurrentBlock;
  onChanged: () => void;
}) {
  const request = useRequest();
  const [isOpen, setIsOpen] = useState(false);
  const name = `${user.firstName} ${user.lastName}`;

  const unblock = async (reason: string) => {
    try {
      await request("POST", `/admin/users/${user.id}/unblock`, { reason });
    } catch (error) {
      const status = error instanceof Response ? error.status : 0;
      if (status === 409 || status === 404) {
        onChanged();
        return status === 409
          ? "This user is no longer blocked."
          : "This user no longer exists.";
      }
      return "Something went wrong. Please try again.";
    }
    toast.success(`${name} was unblocked`);
    setIsOpen(false);
    onChanged();
    return null;
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" aria-label={`Unblock ${name}`}>
          <ArrowCounterClockwiseIcon />
          Unblock
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-base">Unblock user?</DialogTitle>
          <DialogDescription>
            The user will get access to their account back and can use the app
            again.
          </DialogDescription>
        </DialogHeader>
        <UserSummary
          rows={[
            { label: "User", value: name },
            { label: "Email", value: user.email },
            { label: "Blocked", value: formatDate(block.blockedAt) },
          ]}
        />
        <ReasonForm
          label="Reason for unblocking"
          notice={
            <p className="flex gap-2 rounded-lg bg-warning p-3 text-sm text-warning-foreground">
              <ShieldWarningIcon className="mt-0.5 size-4 shrink-0" />
              <span className="wrap-anywhere">
                Reason for the block: {block.reason}
              </span>
            </p>
          }
          submitLabel="Unblock"
          submitIcon={<ArrowCounterClockwiseIcon />}
          onSubmit={unblock}
          onClose={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
