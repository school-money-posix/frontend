import { ArrowCounterClockwiseIcon, ProhibitIcon } from "@phosphor-icons/react";
import { useState } from "react";
import { toast } from "sonner";
import { ReasonForm } from "@/components/admin/reason-form";
import { SummaryList } from "@/components/admin/summary-list";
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

const ACTIONS = {
  block: {
    label: "Block",
    icon: ProhibitIcon,
    variant: "destructive",
    reasonLabel: "Reason for the block",
    result: "was blocked",
  },
  unblock: {
    label: "Unblock",
    icon: ArrowCounterClockwiseIcon,
    variant: "default",
    reasonLabel: "Reason for unblocking",
    result: "was unblocked",
  },
} as const;

export function BlockDialog({
  action,
  path,
  noun,
  name,
  description,
  summary,
  notice,
  onChanged,
}: {
  action: keyof typeof ACTIONS;
  path: string;
  noun: string;
  name: string;
  description: string;
  summary: { label: string; value: string }[];
  notice?: string;
  onChanged: () => void;
}) {
  const request = useRequest();
  const [isOpen, setIsOpen] = useState(false);
  const { label, icon: Icon, variant, reasonLabel, result } = ACTIONS[action];

  const submit = async (reason: string) => {
    try {
      await request("POST", `${path}/${action}`, { reason });
      toast.success(`${name} ${result}`);
    } catch (error) {
      const status = error instanceof Response ? error.status : 0;
      if (status !== 409 && status !== 404) {
        return "Something went wrong. Please try again.";
      }
      toast.error(
        "The status has changed in the meantime. Check it and try again.",
      );
    }
    setIsOpen(false);
    onChanged();
    return null;
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" aria-label={`${label} ${name}`}>
          <Icon />
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base">
            {label} {noun}?
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <SummaryList rows={summary} />
        <ReasonForm
          label={reasonLabel}
          notice={notice}
          submitLabel={label}
          submitIcon={<Icon />}
          submitVariant={variant}
          onSubmit={submit}
          onClose={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
