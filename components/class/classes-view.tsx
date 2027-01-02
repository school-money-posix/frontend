"use client";

import { ClassCard } from "@/components/class/class-card";
import { CreateClassDialog } from "@/components/class/create-class-dialog";
import { JoinClassDialog } from "@/components/class/join-class-dialog";
import { LoadingScreen } from "@/components/loading-screen";
import { useClasses } from "@/hooks/use-classes";
import type { ClassSummary } from "@/types/class/list";

export function ClassesView() {
  const { classes, hasError, reload } = useClasses();

  if (!classes && !hasError) {
    return <LoadingScreen />;
  }

  return (
    <main className="flex flex-1 flex-col gap-6 p-4 md:px-10 md:py-8">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">My classes</h1>
          <p className="text-sm text-muted-foreground">
            Classes your children belong to and classes where you are the
            treasurer.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <JoinClassDialog onJoined={reload} />
          <CreateClassDialog />
        </div>
      </header>
      {classes ? (
        <ClassList items={classes} />
      ) : (
        <p role="alert" className="text-sm text-destructive">
          Something went wrong. Please try again.
        </p>
      )}
    </main>
  );
}

function ClassList({ items }: { items: ClassSummary[] }) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        You are not in any class yet. Join one with the code from the treasurer,
        or create your own.
      </p>
    );
  }

  return (
    <ul className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <li key={item.id} className="flex flex-col">
          <ClassCard item={item} />
        </li>
      ))}
    </ul>
  );
}
