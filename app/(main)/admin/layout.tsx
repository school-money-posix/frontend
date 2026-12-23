"use client";

import { notFound } from "next/navigation";
import { useUser } from "@/contexts/userContext";

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  const { user } = useUser();

  if (user?.role !== "admin") {
    notFound();
  }
  return children;
}
