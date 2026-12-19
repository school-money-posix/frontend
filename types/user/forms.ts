import * as z from "zod";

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
