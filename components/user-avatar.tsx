import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { User } from "@/types/user";

export function UserAvatar({
  user,
  size,
}: {
  user: User;
  size?: React.ComponentProps<typeof Avatar>["size"];
}) {
  const initials = user.firstName.charAt(0) + user.lastName.charAt(0);

  return (
    <Avatar size={size} className="after:hidden">
      <AvatarImage
        src={user.avatarUrl ?? undefined}
        alt={`${user.firstName} ${user.lastName}`}
      />
      <AvatarFallback className="bg-accent font-semibold text-accent-foreground uppercase">
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
