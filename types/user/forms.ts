import * as z from "zod";
import { createPasswordSchema } from "@/types/auth/forms";

export const personalDataSchema = z.object({
  firstName: z.string().trim().min(1, "Podaj imię"),
  lastName: z.string().trim().min(1, "Podaj nazwisko"),
  email: z.email("Podaj poprawny adres e-mail"),
});

export type PersonalDataForm = z.infer<typeof personalDataSchema>;

export const avatarTypes = ["image/jpeg", "image/png"];

const MAX_AVATAR_BYTES = 1024 * 1024;

export const avatarSchema = z
  .file()
  .mime(avatarTypes, "Wybierz plik JPG lub PNG")
  .max(MAX_AVATAR_BYTES, "Zdjęcie może mieć maksymalnie 1 MB");

const SCHOOL_MONEY_BANK_CODE = "99900000";
const INVALID_IBAN = "Podaj poprawny polski numer IBAN, zaczynający się od PL";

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
          "Podaj rachunek w banku, a nie konto SchoolMoney",
        ),
    ),
});

export type PayoutAccountForm = z.infer<typeof payoutAccountSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Podaj obecne hasło"),
    newPassword: createPasswordSchema({
      tooShort: "Hasło musi mieć co najmniej 8 znaków",
      tooLong: "Hasło jest za długie",
    }),
    confirmPassword: z.string().min(1, "Powtórz nowe hasło"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    error: "Hasła nie są takie same",
    path: ["confirmPassword"],
  });

export type ChangePasswordForm = z.infer<typeof changePasswordSchema>;
