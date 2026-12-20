import { CoinVerticalIcon, PiggyBankIcon } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/utils";

export function LoadingScreen({ className }: { className?: string }) {
  return (
    <main
      role="status"
      className={cn(
        "flex flex-1 flex-col items-center justify-center gap-3",
        className,
      )}
    >
      <div className="flex flex-col items-center">
        <CoinVerticalIcon
          weight="fill"
          className="size-5 animate-coin-drop text-warning-foreground motion-reduce:animate-none"
        />
        <PiggyBankIcon
          weight="duotone"
          className="size-16 origin-bottom animate-piggy-gulp text-primary motion-reduce:animate-none"
        />
      </div>
      <p className="text-sm text-muted-foreground">Counting coins…</p>
    </main>
  );
}
