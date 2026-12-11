import Image from "next/image";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-muted p-6">
      <div className="flex items-center gap-2">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary">
          <Image src="/coins.svg" alt="" width={20} height={20} />
        </div>
        <span className="text-xl font-semibold">SchoolMoney</span>
      </div>
      {children}
    </main>
  );
}
