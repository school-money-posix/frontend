import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EditFundraiserView } from "@/components/fundraiser/edit-fundraiser-view";

export const metadata: Metadata = {
  title: "Edit fundraiser · SchoolMoney",
};

export default async function EditFundraiserPage({
  params,
}: PageProps<"/fundraisers/[id]/edit">) {
  const fundraiserId = Number((await params).id);
  if (!Number.isInteger(fundraiserId)) {
    notFound();
  }
  return <EditFundraiserView fundraiserId={fundraiserId} />;
}
