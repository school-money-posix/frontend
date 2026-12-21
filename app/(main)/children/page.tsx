import type { Metadata } from "next";
import { ChildrenView } from "@/components/children/children-view";

export const metadata: Metadata = {
  title: "Children · SchoolMoney",
};

export default function ChildrenPage() {
  return <ChildrenView />;
}
