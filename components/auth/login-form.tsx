"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { FormField } from "@/components/form-field";
import { Button } from "@/components/ui/button";
import { useUser } from "@/contexts/userContext";
import { isAccountBlocked } from "@/hooks/use-request";
import { loginSchema, type LoginForm as LoginValues } from "@/types/auth/forms";

export function LoginForm() {
  const { login } = useUser();
  const {
    register,
    handleSubmit,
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
    } catch (error) {
      setError("root", { message: await loginErrorMessage(error) });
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
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
        <FormField
          label="Password"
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
        Log in
      </Button>
    </form>
  );
}

async function loginErrorMessage(error: unknown) {
  if (error instanceof Response && error.status === 401) {
    return "Invalid email or password";
  }
  if (error instanceof Response && (await isAccountBlocked(error))) {
    return "Your account has been blocked.";
  }
  return "Something went wrong. Please try again.";
}
