import Link from "next/link";

export function AuthCard({
  title,
  description,
  footer,
  children,
}: {
  title: string;
  description: string;
  footer: { text: string; linkText: string; href: string };
  children: React.ReactNode;
}) {
  return (
    <div className="flex w-full max-w-100 flex-col gap-5 rounded-xl border bg-card p-8 text-card-foreground shadow-xs">
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
      <p className="text-center text-sm text-muted-foreground">
        {footer.text}{" "}
        <Link
          href={footer.href}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          {footer.linkText}
        </Link>
      </p>
    </div>
  );
}
