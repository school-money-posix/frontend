import * as z from "zod";

const MAX_PASSWORD_BYTES = 72;

export const createPasswordSchema = (messages: {
  tooShort: string;
  tooLong: string;
}) =>
  z
    .string()
    .min(8, messages.tooShort)
    .refine(
      (v) => new TextEncoder().encode(v).length <= MAX_PASSWORD_BYTES,
      messages.tooLong,
    );

export const passwordSchema = createPasswordSchema({
  tooShort: "Password must be at least 8 characters",
  tooLong: "Password is too long",
});

export const signupSchema = z
  .object({
    firstName: z.string().trim().min(1, "Enter your first name"),
    lastName: z.string().trim().min(1, "Enter your last name"),
    email: z.email("Enter a valid email address"),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    error: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type SignupForm = z.infer<typeof signupSchema>;

export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

export type LoginForm = z.infer<typeof loginSchema>;
