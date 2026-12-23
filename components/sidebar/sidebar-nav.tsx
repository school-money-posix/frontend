import {
  ChatCircleIcon,
  CoinsIcon,
  GraduationCapIcon,
  UserIcon,
  UsersIcon,
  WalletIcon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { useUnreadCounts } from "@/contexts/unreadCountsContext";
import { cn } from "@/lib/utils";
import type { Role } from "@/types/user";

const navItems = {
  user: [
    { href: "/children", label: "Children", icon: UsersIcon },
    { href: "/classes", label: "Classes", icon: GraduationCapIcon },
    { href: "/wallet", label: "Wallet", icon: WalletIcon },
    { href: "/messages", label: "Messages", icon: ChatCircleIcon },
    { href: "/profile", label: "Profile", icon: UserIcon },
  ],
  admin: [
    { href: "/admin/users", label: "Users", icon: UsersIcon },
    { href: "/admin/classes", label: "Classes", icon: GraduationCapIcon },
    { href: "/admin/fundraisers", label: "Fundraisers", icon: CoinsIcon },
    { href: "/admin/messages", label: "Messages", icon: ChatCircleIcon },
  ],
};

export function SidebarNav({ role }: { role: Role }) {
  const pathname = usePathname();
  const { unreadConversationCount } = useUnreadCounts();

  return (
    <nav className="flex flex-1 flex-col gap-1">
      {navItems[role].map(({ href, label, icon: Icon }) => {
        const isActive = pathname.startsWith(href);
        const badge = href.endsWith("/messages") ? unreadConversationCount : 0;

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "relative flex h-9 items-center gap-3 rounded-md px-3 text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent",
              isActive &&
                "bg-sidebar-accent font-semibold text-sidebar-accent-foreground",
            )}
          >
            <Icon className="size-4 shrink-0" />
            <span className="max-md:sr-only">{label}</span>
            {badge > 0 && (
              <Badge className="ml-auto max-md:absolute max-md:top-0 max-md:right-0 max-md:h-4 max-md:px-1">
                {badge}
                <span className="sr-only"> unread</span>
              </Badge>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
