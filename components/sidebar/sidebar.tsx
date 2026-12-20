"use client";

import Image from "next/image";
import { SidebarNav } from "@/components/sidebar/sidebar-nav";
import { SidebarUser } from "@/components/sidebar/sidebar-user";
import { SidebarWallet } from "@/components/sidebar/sidebar-wallet";
import { useUser } from "@/contexts/userContext";

export function Sidebar() {
  const { user } = useUser();

  if (!user) {
    return null;
  }

  return (
    <aside className="sticky top-0 flex h-svh w-16 shrink-0 flex-col gap-6 border-r border-sidebar-border bg-sidebar px-3 pt-6 pb-4 md:w-64 md:px-4">
      <div className="flex items-center gap-2 px-1 md:px-2">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary">
          <Image src="/coins.svg" alt="" width={18} height={18} />
        </div>
        <div className="flex flex-col max-md:sr-only">
          <span className="font-medium">SchoolMoney</span>
          {user.role === "admin" && (
            <span className="text-xs text-muted-foreground">Admin panel</span>
          )}
        </div>
      </div>
      <SidebarNav role={user.role} />
      {user.role === "user" && <SidebarWallet />}
      <SidebarUser user={user} />
    </aside>
  );
}
