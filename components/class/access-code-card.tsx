import { ArrowsClockwiseIcon, CopyIcon, LockIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
import { formatDate } from "@/lib/date";

export function AccessCodeCard({
  classId,
  code,
  generatedAt,
  onChanged,
}: {
  classId: number;
  code: string;
  generatedAt: string;
  onChanged: () => void;
}) {
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success("Access code copied");
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <Card className="gap-4 px-6">
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <LockIcon className="size-5" />
        </div>
        <div className="flex flex-col">
          <h2 className="text-base font-medium">Class access code</h2>
          <p className="text-sm text-muted-foreground">
            Give it to parents so they can join their child to the class.
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2 rounded-lg bg-muted px-4 py-3">
        <p className="text-2xl font-semibold tracking-widest">{code}</p>
        <Button type="button" variant="ghost" size="sm" onClick={handleCopy}>
          <CopyIcon />
          Copy
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted-foreground">
          Generated {formatDate(generatedAt)}
        </p>
        <NewCodeDialog classId={classId} onChanged={onChanged} />
      </div>
    </Card>
  );
}

function NewCodeDialog({
  classId,
  onChanged,
}: {
  classId: number;
  onChanged: () => void;
}) {
  const request = useRequest();
  const [isOpen, setIsOpen] = useState(false);
  const [isWorking, setIsWorking] = useState(false);
  const [hasError, setHasError] = useState(false);

  const generate = async () => {
    setIsWorking(true);
    setHasError(false);
    try {
      await request("POST", `/classes/${classId}/access-code`);
    } catch (error) {
      setIsWorking(false);
      if (error instanceof Response && error.status === 409) {
        toast.error(CLASS_BLOCKED);
        setIsOpen(false);
        onChanged();
        return;
      }
      setHasError(true);
      return;
    }
    toast.success("New access code generated");
    setIsWorking(false);
    setIsOpen(false);
    onChanged();
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm">
          <ArrowsClockwiseIcon />
          New code
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogLock active={isWorking} />
        <DialogHeader>
          <DialogTitle className="text-base">Generate a new code?</DialogTitle>
          <DialogDescription>
            The current code will stop working. Children that already joined
            stay in the class.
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
            disabled={isWorking}
            onClick={() => setIsOpen(false)}
            className="px-4"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={isWorking}
            onClick={generate}
            className="px-4"
          >
            Generate code
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
