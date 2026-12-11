"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { useUser } from "@/contexts/userContext";
import {
  signupSchema,
  type SignupForm as SignupValues,
} from "@/types/auth/forms";

export function SignupForm() {
  const { signup } = useUser();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(signupSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const onSubmit = async (values: SignupValues) => {
    try {
      await signup(values);
      reset();
      router.push("/");
    } catch (error) {
      const isTaken = error instanceof Response && error.status === 409;
      setError("root", {
        message: isTaken
          ? "Ten adres e-mail jest już zajęty"
          : "Coś poszło nie tak. Spróbuj ponownie.",
      });
    }
  };

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-5"
    >
      <div className="flex flex-col gap-4">
        <div className="flex gap-3">
          <FormField
            label="Imię"
            autoComplete="given-name"
            error={errors.firstName?.message}
            {...register("firstName")}
          />
          <FormField
            label="Nazwisko"
            autoComplete="family-name"
            error={errors.lastName?.message}
            {...register("lastName")}
          />
        </div>
        <FormField
          label="E-mail"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <FormField
          label="Hasło"
          type="password"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password", { deps: "confirmPassword" })}
        />
        <FormField
          label="Powtórz hasło"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
      </div>
      {errors.root && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting}>
        Utwórz konto
      </Button>
    </form>
  );
}
