import type { Metadata } from "next";
import { ClassesView } from "@/components/class/classes-view";

export const metadata: Metadata = {
  title: "Classes · SchoolMoney",
};

export default function ClassesPage() {
  return <ClassesView />;
}
