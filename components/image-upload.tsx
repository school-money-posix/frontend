import { TrashIcon, UploadSimpleIcon } from "@phosphor-icons/react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { avatarTypes, type AvatarChange } from "@/types/avatar/forms";
import type * as z from "zod";

export function ImageUpload({
  noun,
  schema,
  currentUrl,
  image,
  disabled,
  onChange,
  renderPreview,
}: {
  noun: string;
  schema: z.ZodType<File>;
  currentUrl: string | null;
  image?: AvatarChange;
  disabled: boolean;
  onChange: (change?: AvatarChange) => void;
  renderPreview: (url: string | null) => React.ReactNode;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const url = image === undefined ? currentUrl : (image?.previewUrl ?? null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }
    const result = schema.safeParse(file);
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }
    setError(null);
    onChange({ file, previewUrl: URL.createObjectURL(file) });
  };

  const handleRemove = () => {
    setError(null);
    onChange(currentUrl ? null : undefined);
  };

  return (
    <div className="flex items-center gap-4">
      {renderPreview(url)}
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
            {url ? `Change ${noun}` : `Upload ${noun}`}
          </Button>
          {url && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={disabled}
              onClick={handleRemove}
            >
              <TrashIcon />
              Remove {noun}
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">JPG or PNG, max. 1 MB</p>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
