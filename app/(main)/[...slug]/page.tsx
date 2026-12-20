import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = {
  title: "Page not found · SchoolMoney",
};

export default function UnknownPage() {
  notFound();
}
