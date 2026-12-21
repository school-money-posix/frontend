import * as z from "zod";
import { getTodayIsoDate } from "@/lib/date";

export const childSchema = z.object({
  firstName: z.string().trim().min(1, "Enter the child's first name"),
  lastName: z.string().trim().min(1, "Enter the child's last name"),
  birthDate: z.iso
    .date("Enter the date of birth")
    .refine(
      (date) => date <= getTodayIsoDate(),
      "Date of birth can't be in the future",
    ),
});

export type ChildForm = z.infer<typeof childSchema>;

export const addParentSchema = z.object({
  email: z.email("Enter a valid email address"),
});

export type AddParentForm = z.infer<typeof addParentSchema>;
