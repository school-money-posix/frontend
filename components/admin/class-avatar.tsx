import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function ClassAvatar({
  name,
  size,
}: {
  name: string;
  size?: React.ComponentProps<typeof Avatar>["size"];
}) {
  return (
    <Avatar size={size} aria-hidden className="after:hidden">
      <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground uppercase">
        {name.slice(0, 3)}
      </AvatarFallback>
    </Avatar>
  );
}
