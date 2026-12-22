import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NewFundraiserView } from "@/components/fundraiser/new-fundraiser-view";

export const metadata: Metadata = {
  title: "Create fundraiser · SchoolMoney",
};

export default async function NewFundraiserPage({
  params,
}: PageProps<"/classes/[id]/fundraisers/new">) {
  const classId = Number((await params).id);
  if (!Number.isInteger(classId)) {
    notFound();
  }
  return <NewFundraiserView classId={classId} />;
}
