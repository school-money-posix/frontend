import { ProhibitIcon, ShieldWarningIcon } from "@phosphor-icons/react";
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
import { describeRole } from "@/lib/admin";
import type { AdminUser } from "@/types/admin";

export function BlockUserDialog({
  user,
  onChanged,
}: {
  user: AdminUser;
  onChanged: () => void;
}) {
  const request = useRequest();
  const [isOpen, setIsOpen] = useState(false);
  const name = `${user.firstName} ${user.lastName}`;

  const block = async (reason: string) => {
    try {
      await request("POST", `/admin/users/${user.id}/block`, { reason });
    } catch (error) {
      const status = error instanceof Response ? error.status : 0;
      if (status === 409 || status === 404) {
        onChanged();
        return status === 409
          ? "This user is already blocked."
          : "This user no longer exists.";
      }
      return "Something went wrong. Please try again.";
    }
    toast.success(`${name} was blocked`);
    setIsOpen(false);
    onChanged();
    return null;
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" aria-label={`Block ${name}`}>
          <ProhibitIcon />
          Block
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-base">Block user?</DialogTitle>
          <DialogDescription>
            The user won&apos;t be able to log in or do anything until they are
            unblocked.
          </DialogDescription>
        </DialogHeader>
        <UserSummary
          rows={[
            { label: "User", value: name },
            { label: "Email", value: user.email },
            { label: "Role", value: describeRole(user) },
          ]}
        />
        <ReasonForm
          label="Reason for the block"
          notice={
            user.role === "treasurer" && (
              <p className="flex gap-2 rounded-lg bg-warning p-3 text-sm text-warning-foreground">
                <ShieldWarningIcon className="mt-0.5 size-4 shrink-0" />
                Open fundraisers run by this treasurer will be paused until they
                are unblocked.
              </p>
            )
          }
          submitLabel="Block"
          submitIcon={<ProhibitIcon />}
          submitVariant="destructive"
          onSubmit={block}
          onClose={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
