"use client";

import { TrashIcon, UploadSimpleIcon } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import { useProfile } from "@/hooks/use-profile";
import type { User } from "@/types/user";
import { avatarSchema, avatarTypes } from "@/types/user/forms";

export function AvatarUpload({ user }: { user: User }) {
  const { uploadAvatar, deleteAvatar } = useProfile();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (action: () => Promise<void>, successMessage: string) => {
    setError(null);
    setIsSaving(true);
    try {
      await action();
      toast.success(successMessage);
    } catch {
      setError("Coś poszło nie tak. Spróbuj ponownie.");
    } finally {
      setIsSaving(false);
    }
  };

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
    save(() => uploadAvatar(file), "Zmieniono zdjęcie");
  };

  return (
    <div className="flex items-center gap-4">
      <UserAvatar user={user} size="xl" />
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
            variant="outline"
            size="sm"
            disabled={isSaving}
            onClick={() => inputRef.current?.click()}
          >
            <UploadSimpleIcon />
            Zmień zdjęcie
          </Button>
          {user.avatarUrl && (
            <Button
              variant="ghost"
              size="sm"
              disabled={isSaving}
              onClick={() => save(deleteAvatar, "Usunięto zdjęcie")}
            >
              <TrashIcon />
              Usuń zdjęcie
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          JPG lub PNG, maks. 1 MB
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
