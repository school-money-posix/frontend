import { TrashIcon, UploadSimpleIcon } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import {
  avatarSchema,
  avatarTypes,
  type AvatarChange,
} from "@/types/avatar/forms";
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
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const avatarUrl =
    avatar === undefined ? person.avatarUrl : (avatar?.previewUrl ?? null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }
    const result = avatarSchema.safeParse(file);
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }
    setError(null);
    onChange({ file, previewUrl: URL.createObjectURL(file) });
  };

  const handleRemove = () => {
    setError(null);
    onChange(person.avatarUrl ? null : undefined);
  };

  return (
    <div className="flex items-center gap-4">
      <UserAvatar person={{ ...person, avatarUrl }} size="xl" />
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap gap-2">
          <input
            ref={inputRef}
            type="file"
            accept={avatarTypes.join()}
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
          >
            <UploadSimpleIcon />
            {avatarUrl ? "Change photo" : "Upload photo"}
          </Button>
          {avatarUrl && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled}
              onClick={handleRemove}
            >
              <TrashIcon />
              Remove photo
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          JPG or PNG, max. 1 MB
        </p>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
