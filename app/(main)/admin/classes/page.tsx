import type { Metadata } from "next";
import { ClassesView } from "@/components/admin/classes-view";

export const metadata: Metadata = {
  title: "Classes · SchoolMoney",
};

export default function AdminClassesPage() {
  return <ClassesView />;
}
