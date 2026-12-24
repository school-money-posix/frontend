import * as z from "zod";
import { passwordSchema } from "@/types/auth/forms";

export const personalDataSchema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name"),
  lastName: z.string().trim().min(1, "Enter your last name"),
  email: z.email("Enter a valid email address"),
});

export type PersonalDataForm = z.infer<typeof personalDataSchema>;

const SCHOOL_MONEY_BANK_CODE = "99900000";
const INVALID_IBAN = "Enter a valid Polish IBAN starting with PL";

export const externalAccountSchema = z.object({
  iban: z
    .string()
    .transform((value) => value.replace(/\s/g, "").toUpperCase())
    .pipe(
      z
        .iban(INVALID_IBAN)
        .regex(/^PL\d{26}$/, INVALID_IBAN)
        .refine(
          (iban) => iban.slice(4, 12) !== SCHOOL_MONEY_BANK_CODE,
          "Enter an external account, not a SchoolMoney account",
        ),
    ),
});

export type ExternalAccountForm = z.infer<typeof externalAccountSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    error: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ChangePasswordForm = z.infer<typeof changePasswordSchema>;
