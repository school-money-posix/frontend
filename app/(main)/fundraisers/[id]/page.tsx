import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FundraiserView } from "@/components/fundraiser/fundraiser-view";

export const metadata: Metadata = {
  title: "Fundraiser · SchoolMoney",
};

export default async function FundraiserPage({
  params,
}: PageProps<"/fundraisers/[id]">) {
  const fundraiserId = Number((await params).id);
  if (!Number.isInteger(fundraiserId)) {
    notFound();
  }
  return <FundraiserView fundraiserId={fundraiserId} />;
}
