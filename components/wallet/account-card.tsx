import { CopyIcon } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatIban } from "@/lib/iban";

export function AccountCard({
  title,
  iban,
  action,
}: {
  title: string;
  iban: string | null;
  action: React.ReactNode;
}) {
  const handleCopy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success("Account number copied");
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <Card size="sm" className="gap-1">
      <CardHeader className="min-h-6 items-center">
        <CardTitle className="text-muted-foreground">
          <h2>{title}</h2>
        </CardTitle>
        <CardAction>{action}</CardAction>
      </CardHeader>
      <CardContent className="min-h-8 flex-row items-center gap-1">
        <p className="font-medium 2xl:text-base">
          {iban ? formatIban(iban) : "No account added"}
        </p>
        {iban && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Copy account number"
            onClick={() => handleCopy(iban)}
          >
            <CopyIcon />
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
