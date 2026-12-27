"use client";

import { notFound, redirect } from "next/navigation";
import { FundraiserForm } from "@/components/fundraiser/fundraiser-form";
import { FundraiserPageHeader } from "@/components/fundraiser/fundraiser-page-header";
import { LoadingScreen } from "@/components/loading-screen";
import { useResource } from "@/hooks/use-resource";
import { getFundraiserStatus } from "@/lib/fundraiser";
import type { Fundraiser } from "@/types/fundraiser";
import { OnlyTreasurer } from "./only-treasurer";

export function EditFundraiserView({ fundraiserId }: { fundraiserId: number }) {
  const loaded = useResource<Fundraiser>(`/fundraisers/${fundraiserId}`);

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
  const fundraiser = loaded.data;
  if (!fundraiser.isTreasurer) {
    return <OnlyTreasurer />;
  }
  if (getFundraiserStatus(fundraiser) !== "open") {
    redirect(`/fundraisers/${fundraiser.id}`);
  }

  return (
    <main className="flex flex-1 flex-col gap-6 p-4 md:px-10 md:py-8">
      <FundraiserPageHeader
        classId={fundraiser.class.id}
        className={fundraiser.class.name}
        title="Edit fundraiser"
        description={`Changes are visible to parents of children in class ${fundraiser.class.name}.`}
      />
      <FundraiserForm
        key={fundraiser.id}
        classId={fundraiser.class.id}
        className={fundraiser.class.name}
        childrenCount={fundraiser.childrenCount}
        fundraiser={fundraiser}
      />
    </main>
  );
}
