import { ButterflyIcon, PiggyBankIcon } from "@phosphor-icons/react/ssr";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="relative">
        <PiggyBankIcon weight="duotone" className="size-32 text-primary" />
        <ButterflyIcon
          weight="fill"
          className="absolute -top-4 left-2/3 size-7 rotate-12 text-warning-foreground"
        />
      </div>
      <h1 className="text-2xl font-semibold">Page not found</h1>
    </main>
  );
}
