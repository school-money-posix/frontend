import * as z from "zod";

const MAX_PASSWORD_BYTES = 72;

export const passwordSchema = z
  .string()
  .min(8, "Hasło musi mieć co najmniej 8 znaków")
  .refine(
    (v) => new TextEncoder().encode(v).length <= MAX_PASSWORD_BYTES,
    "Hasło jest za długie",
  );

export const signupSchema = z
  .object({
    firstName: z.string().trim().min(1, "Podaj imię"),
    lastName: z.string().trim().min(1, "Podaj nazwisko"),
    email: z.email("Podaj poprawny adres e-mail"),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Powtórz hasło"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    error: "Hasła nie są takie same",
    path: ["confirmPassword"],
  });

export type SignupForm = z.infer<typeof signupSchema>;

export const loginSchema = z.object({
  email: z.email("Podaj poprawny adres e-mail"),
  password: z.string().min(1, "Podaj hasło"),
});

export type LoginForm = z.infer<typeof loginSchema>;
