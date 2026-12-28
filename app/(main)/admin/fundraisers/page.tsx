import type { Metadata } from "next";
import { FundraisersView } from "@/components/admin/fundraisers-view";

export const metadata: Metadata = {
  title: "Fundraisers · SchoolMoney",
};

export default function AdminFundraisersPage() {
  return <FundraisersView />;
}
