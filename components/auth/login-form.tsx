"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { useUser } from "@/contexts/userContext";
import { loginSchema, type LoginForm as LoginValues } from "@/types/auth/forms";

export function LoginForm() {
  const { login } = useUser();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: "onSubmit",
    reValidateMode: "onChange",
  });

  const onSubmit = async (values: LoginValues) => {
    try {
      await login(values);
      reset();
      router.push("/");
    } catch (error) {
      const isInvalid = error instanceof Response && error.status === 401;
      setError("root", {
        message: isInvalid
          ? "Nieprawidłowy e-mail lub hasło"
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
          autoComplete="current-password"
          error={errors.password?.message}
          {...register("password")}
        />
      </div>
      {errors.root && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}
      <Button type="submit" disabled={isSubmitting}>
        Zaloguj się
      </Button>
    </form>
  );
}
