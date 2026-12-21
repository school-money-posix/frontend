import { SignOutIcon } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import { useUser } from "@/contexts/userContext";
import type { User } from "@/types/user";

export function SidebarUser({ user }: { user: User }) {
  const { logout } = useUser();

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="flex flex-col items-center gap-2 md:flex-row md:p-2">
      <UserAvatar person={user} />
      <div className="flex min-w-0 flex-1 flex-col max-md:sr-only">
        <span className="truncate text-sm font-medium">
          {user.firstName} {user.lastName}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {user.email}
        </span>
      </div>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Log out"
        onClick={handleLogout}
        className="text-muted-foreground md:-mr-2"
      >
        <SignOutIcon />
      </Button>
    </div>
  );
}
