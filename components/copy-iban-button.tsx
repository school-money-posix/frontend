import { CopyIcon } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function CopyIbanButton({ iban }: { iban: string }) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(iban);
      toast.success("Account number copied");
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label="Copy account number"
      onClick={copy}
    >
      <CopyIcon />
    </Button>
  );
}
