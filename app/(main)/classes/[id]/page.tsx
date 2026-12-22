import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClassView } from "@/components/class/class-view";

export const metadata: Metadata = {
  title: "Class · SchoolMoney",
};

export default async function ClassPage({
  params,
}: PageProps<"/classes/[id]">) {
  const classId = Number((await params).id);
  if (!Number.isInteger(classId)) {
    notFound();
  }
  return <ClassView classId={classId} />;
}
