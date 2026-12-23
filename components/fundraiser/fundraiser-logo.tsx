import { CoinsIcon } from "@phosphor-icons/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export function FundraiserLogo({
  url,
  className,
}: {
  url: string | null;
  className?: string;
}) {
  return (
    <Avatar className={cn("size-12 rounded-xl after:rounded-xl", className)}>
      <AvatarImage src={url ?? undefined} alt="" className="rounded-xl" />
      <AvatarFallback className="rounded-xl bg-accent text-accent-foreground">
        <CoinsIcon className="size-1/2" />
      </AvatarFallback>
    </Avatar>
  );
}
