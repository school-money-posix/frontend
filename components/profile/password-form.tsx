"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { useProfile } from "@/hooks/use-profile";
import { changePasswordSchema, type ChangePasswordForm } from "@/types/user/forms";

const toggleLabels = {
  showPasswordLabel: "Pokaż hasło",
  hidePasswordLabel: "Ukryj hasło",
};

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
      toast.success("Zmieniono hasło");
    } catch (error) {
      if (error instanceof Response && error.status === 403) {
        setError(
          "currentPassword",
          { message: "Obecne hasło jest nieprawidłowe" },
          { shouldFocus: true },
        );
        return;
      }
      setError("root", { message: "Coś poszło nie tak. Spróbuj ponownie." });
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
        label="Obecne hasło"
        type="password"
        autoComplete="current-password"
        error={errors.currentPassword?.message}
        {...toggleLabels}
        {...register("currentPassword")}
      />
      <FormField
        label="Nowe hasło"
        type="password"
        autoComplete="new-password"
        error={errors.newPassword?.message}
        {...toggleLabels}
        {...register("newPassword", { deps: "confirmPassword" })}
      />
      <FormField
        label="Powtórz nowe hasło"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...toggleLabels}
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
        Zmień hasło
      </Button>
    </form>
  );
}
