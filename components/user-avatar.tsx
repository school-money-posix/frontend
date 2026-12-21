import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Person } from "@/types/user";

export function UserAvatar({
  person,
  size,
}: {
  person: Person;
  size?: React.ComponentProps<typeof Avatar>["size"];
}) {
  const initials = person.firstName.charAt(0) + person.lastName.charAt(0);

  return (
    <Avatar size={size} className="after:hidden">
      <AvatarImage
        src={person.avatarUrl ?? undefined}
        alt={`${person.firstName} ${person.lastName}`}
      />
      <AvatarFallback className="bg-accent font-semibold text-accent-foreground uppercase">
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
