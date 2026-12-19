import { EyeIcon, EyeSlashIcon } from "@phosphor-icons/react";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function FormField({
  label,
  error,
  type,
  showPasswordLabel = "Show password",
  hidePasswordLabel = "Hide password",
  ...props
}: React.ComponentProps<typeof Input> & {
  label: string;
  error?: string;
  showPasswordLabel?: string;
  hidePasswordLabel?: string;
}) {
  const id = useId();
  const errorId = `${id}-error`;
  const isPassword = type === "password";
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <Label htmlFor={id} className="leading-5">
        {label}
      </Label>
      <div className="relative">
        <Input
          id={id}
          type={isPassword && isVisible ? "text" : type}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          className={cn("px-3 shadow-none", isPassword && "pr-10")}
          {...props}
        />
        {isPassword && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={isVisible ? hidePasswordLabel : showPasswordLabel}
            onClick={() => setIsVisible(!isVisible)}
            className="absolute top-0 right-0 text-muted-foreground hover:bg-transparent dark:hover:bg-transparent"
          >
            {isVisible ? <EyeSlashIcon /> : <EyeIcon />}
          </Button>
        )}
      </div>
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
