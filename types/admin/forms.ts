import * as z from "zod";

export const reasonSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, "Enter the reason")
    .max(1000, "The reason can be at most 1000 characters"),
});

export type ReasonForm = z.infer<typeof reasonSchema>;
