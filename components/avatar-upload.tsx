import { ImageUpload } from "@/components/image-upload";
import { UserAvatar } from "@/components/user-avatar";
import { avatarSchema, type AvatarChange } from "@/types/avatar/forms";
import type { Person } from "@/types/user";

export function AvatarUpload({
  person,
  avatar,
  disabled,
  onChange,
}: {
  person: Person;
  avatar?: AvatarChange;
  disabled: boolean;
  onChange: (change?: AvatarChange) => void;
}) {
  return (
    <ImageUpload
      noun="photo"
      schema={avatarSchema}
      currentUrl={person.avatarUrl}
      image={avatar}
      disabled={disabled}
      onChange={onChange}
      renderPreview={(url) => (
        <UserAvatar person={{ ...person, avatarUrl: url }} size="xl" />
      )}
    />
  );
}
