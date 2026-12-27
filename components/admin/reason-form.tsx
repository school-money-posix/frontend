import { zodResolver } from "@hookform/resolvers/zod";
import { useId } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { DialogFooter, DialogLock } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  reasonSchema,
  type ReasonForm as ReasonValues,
} from "@/types/admin/forms";

export function ReasonForm({
  label,
  notice,
  submitLabel,
  submitIcon,
  submitVariant,
  onSubmit,
  onClose,
}: {
  label: string;
  notice?: React.ReactNode;
  submitLabel: string;
  submitIcon: React.ReactNode;
  submitVariant?: React.ComponentProps<typeof Button>["variant"];
  onSubmit: (reason: string) => Promise<string | null>;
  onClose: () => void;
}) {
  const id = useId();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(reasonSchema),
    defaultValues: { reason: "" },
  });

  const submitReason = async ({ reason }: ReasonValues) => {
    const error = await onSubmit(reason);
    if (error) {
      setError("root", { message: error });
    }
  };

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit(submitReason)}
      className="flex flex-col gap-4"
    >
      <DialogLock active={isSubmitting} />
      <div className="flex flex-col gap-2">
        <Label htmlFor={id} className="leading-5">
          {label}
        </Label>
        <Textarea
          id={id}
          rows={3}
          aria-invalid={!!errors.reason}
          aria-describedby={`${id}-hint`}
          className="min-h-20 shadow-none"
          {...register("reason")}
        />
        {errors.reason ? (
          <p id={`${id}-hint`} className="text-sm text-destructive">
            {errors.reason.message}
          </p>
        ) : (
          <p id={`${id}-hint`} className="text-xs text-muted-foreground">
            The user will see the reason in an email.
          </p>
        )}
      </div>
      {notice}
      {errors.root && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={onClose}
          className="px-4"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant={submitVariant}
          disabled={isSubmitting}
          className="px-4"
        >
          {submitIcon}
          {submitLabel}
        </Button>
      </DialogFooter>
    </form>
  );
}
