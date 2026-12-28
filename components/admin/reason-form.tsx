import { zodResolver } from "@hookform/resolvers/zod";
import { ShieldWarningIcon } from "@phosphor-icons/react";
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
  notice?: string;
  submitLabel: string;
  submitIcon: React.ReactNode;
  submitVariant?: React.ComponentProps<typeof Button>["variant"];
  onSubmit: (reason: string) => Promise<string | null>;
  onClose: () => void;
}) {
  const id = useId();
  const errorId = `${id}-error`;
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
          aria-describedby={errors.reason ? errorId : undefined}
          className="min-h-20 wrap-anywhere shadow-none"
          {...register("reason")}
        />
        {errors.reason && (
          <p id={errorId} className="text-sm text-destructive">
            {errors.reason.message}
          </p>
        )}
      </div>
      {notice && (
        <p className="flex gap-2 rounded-lg bg-warning p-3 text-sm text-warning-foreground">
          <ShieldWarningIcon className="mt-0.5 size-4 shrink-0" />
          <span className="wrap-anywhere">{notice}</span>
        </p>
      )}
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
