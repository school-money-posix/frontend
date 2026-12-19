import * as z from "zod";

export const personalDataSchema = z.object({
  firstName: z.string().trim().min(1, "Podaj imię"),
  lastName: z.string().trim().min(1, "Podaj nazwisko"),
  email: z.email("Podaj poprawny adres e-mail"),
});

export type PersonalDataForm = z.infer<typeof personalDataSchema>;
