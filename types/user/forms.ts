import * as z from "zod";
import { passwordSchema } from "@/types/auth/forms";

export const personalDataSchema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name"),
  lastName: z.string().trim().min(1, "Enter your last name"),
  email: z.email("Enter a valid email address"),
});

export type PersonalDataForm = z.infer<typeof personalDataSchema>;

export type AvatarChange = { file: File; previewUrl: string } | null;

export const avatarTypes = ["image/jpeg", "image/png"];

const MAX_AVATAR_BYTES = 1024 * 1024;

export const avatarSchema = z
  .file()
  .mime(avatarTypes, "Choose a JPG or PNG file")
  .max(MAX_AVATAR_BYTES, "Photo must be at most 1 MB");

const SCHOOL_MONEY_BANK_CODE = "99900000";
const INVALID_IBAN = "Enter a valid Polish IBAN starting with PL";

export const payoutAccountSchema = z.object({
  iban: z
    .string()
    .transform((value) => value.replace(/\s/g, "").toUpperCase())
    .pipe(
      z
        .iban(INVALID_IBAN)
        .regex(/^PL\d{26}$/, INVALID_IBAN)
        .refine(
          (iban) => iban.slice(4, 12) !== SCHOOL_MONEY_BANK_CODE,
          "Enter a bank account, not a SchoolMoney account",
        ),
    ),
});

export type PayoutAccountForm = z.infer<typeof payoutAccountSchema>;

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
