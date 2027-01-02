import { ProhibitIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogLock,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useRequest } from "@/hooks/use-request";
import { CLASS_BLOCKED } from "@/lib/class";
import type { ClassChild } from "@/types/class";

export function RemoveChildDialog({
  classId,
  classTitle,
  child,
  trigger,
  onChanged,
}: {
  classId: number;
  classTitle: string;
  child: ClassChild;
  trigger?: React.ReactNode;
  onChanged: () => void;
}) {
  const request = useRequest();
  const [isOpen, setIsOpen] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [hasError, setHasError] = useState(false);

  const remove = async () => {
    setIsRemoving(true);
    setHasError(false);
    try {
      await request("DELETE", `/classes/${classId}/children/${child.id}`);
    } catch (error) {
      setIsRemoving(false);
      if (error instanceof Response && error.status === 409) {
        toast.error(CLASS_BLOCKED);
        setIsOpen(false);
        onChanged();
        return;
      }
      setHasError(true);
      return;
    }
    toast.success(`${child.firstName} was removed from the class`);
    setIsRemoving(false);
    setIsOpen(false);
    onChanged();
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button
            variant="outline"
            size="sm"
            aria-label={`Remove ${child.firstName} ${child.lastName}`}
          >
            <ProhibitIcon />
            Remove
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogLock active={isRemoving} />
        <DialogHeader>
          <DialogTitle className="text-base">Remove from class</DialogTitle>
          <DialogDescription>
            Remove {child.firstName} {child.lastName} from class {classTitle}?
            Money already paid for {child.firstName} in the class fundraisers
            will be returned to the payers. If the treasurer has already paid
            money out of a fundraiser, they will get their share of what is left
            when it is closed.
          </DialogDescription>
        </DialogHeader>
        {hasError && (
          <p role="alert" className="text-sm text-destructive">
            Something went wrong. Please try again.
          </p>
        )}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={isRemoving}
            onClick={() => setIsOpen(false)}
            className="px-4"
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={isRemoving}
            onClick={remove}
            className="px-4"
          >
            Remove
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
