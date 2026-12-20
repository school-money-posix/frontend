"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { useProfile } from "@/hooks/use-profile";
import { changePasswordSchema, type ChangePasswordForm } from "@/types/user/forms";

export function PasswordForm() {
  const { changePassword } = useProfile();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = async (values: ChangePasswordForm) => {
    try {
      await changePassword(values);
      reset();
      toast.success("Password changed");
    } catch (error) {
      if (error instanceof Response && error.status === 403) {
        setError(
          "currentPassword",
          { message: "Current password is incorrect" },
          { shouldFocus: true },
        );
        return;
      }
      setError("root", { message: "Something went wrong. Please try again." });
    }
  };

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-4"
    >
      <FormField
        label="Current password"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...register("currentPassword")}
      />
      <FormField
        label="New password"
        type="password"
        autoComplete="new-password"
        error={errors.newPassword?.message}
        {...register("newPassword", { deps: "confirmPassword" })}
      />
      <FormField
        label="Confirm new password"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />
      {errors.root && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}
      <Button
        type="submit"
        variant="outline"
        disabled={isSubmitting}
        className="self-end px-4"
      >
        Change password
      </Button>
    </form>
  );
}
