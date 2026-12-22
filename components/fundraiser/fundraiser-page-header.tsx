import Link from "next/link";

export function FundraiserPageHeader({
  classId,
  className,
  title,
  description,
}: {
  classId: number;
  className: string;
  title: string;
  description: string;
}) {
  return (
    <header className="flex flex-col gap-1">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
        <Link href="/classes" className="hover:underline">
          Classes
        </Link>
        <span aria-hidden> / </span>
        <Link href={`/classes/${classId}`} className="hover:underline">
          {className}
        </Link>
        <span aria-hidden> / </span>
        <span>{title}</span>
      </nav>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-sm text-muted-foreground">{description}</p>
    </header>
  );
}
