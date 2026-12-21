"use client";

import { ChildCard } from "@/components/children/child-card";
import { ChildDialog } from "@/components/children/child-dialog";
import { LoadingScreen } from "@/components/loading-screen";
import { useChildren } from "@/hooks/use-children";
import type { Child } from "@/types/child";

export function ChildrenView() {
  const { children, hasError, reload } = useChildren();

  if (!children && !hasError) {
    return <LoadingScreen />;
  }

  return (
    <main className="flex flex-1 flex-col gap-6 p-4 md:px-10 md:py-8">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">My children</h1>
          <p className="text-sm text-muted-foreground">
            Add a child, then join them to a class with a code from the
            treasurer.
          </p>
        </div>
        <ChildDialog onSaved={reload} />
      </header>
      {children ? (
        <ChildList items={children} onChanged={reload} />
      ) : (
        <p role="alert" className="text-sm text-destructive">
          Something went wrong. Please try again.
        </p>
      )}
    </main>
  );
}

function ChildList({
  items,
  onChanged,
}: {
  items: Child[];
  onChanged: () => void;
}) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        You haven&apos;t added any children yet.
      </p>
    );
  }

  return (
    <ul className="grid items-start gap-6 lg:grid-cols-2 xl:grid-cols-3">
      {items.map((child) => (
        <li key={child.id}>
          <ChildCard child={child} onChanged={onChanged} />
        </li>
      ))}
    </ul>
  );
}
