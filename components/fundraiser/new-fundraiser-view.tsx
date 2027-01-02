"use client";

import { notFound, redirect } from "next/navigation";
import { FundraiserForm } from "@/components/fundraiser/fundraiser-form";
import { FundraiserPageHeader } from "@/components/fundraiser/fundraiser-page-header";
import { LoadingScreen } from "@/components/loading-screen";
import { useResource } from "@/hooks/use-resource";
import type { FundraiserClass } from "@/types/fundraiser";
import { OnlyTreasurer } from "./only-treasurer";

export function NewFundraiserView({ classId }: { classId: number }) {
  const loaded = useResource<FundraiserClass>(`/classes/${classId}`);

  if (!loaded) {
    return <LoadingScreen />;
  }
  if (loaded.status === "not-found") {
    notFound();
  }
  if (!loaded.data) {
    return (
      <p role="alert" className="p-10 text-sm text-destructive">
        Something went wrong. Please try again.
      </p>
    );
  }
  const { name, childrenCount, isBlocked, isTreasurer } = loaded.data;
  if (!isTreasurer) {
    return <OnlyTreasurer />;
  }
  if (isBlocked) {
    redirect(`/classes/${classId}`);
  }

  return (
    <main className="flex flex-1 flex-col gap-6 p-4 md:px-10 md:py-8">
      <FundraiserPageHeader
        classId={classId}
        className={name}
        title="Create fundraiser"
        description={`Parents of children in class ${name} will see the new fundraiser.`}
      />
      <FundraiserForm
        classId={classId}
        className={name}
        childrenCount={childrenCount}
      />
    </main>
  );
}
