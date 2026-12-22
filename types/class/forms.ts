import * as z from "zod";

export const createClassSchema = z.object({
  name: z.string().trim().min(1, "Enter the class name"),
  school: z.string().trim().min(1, "Enter the school"),
  requiresApproval: z.boolean(),
});

export type CreateClassForm = z.infer<typeof createClassSchema>;

export const joinClassSchema = z.object({
  childId: z.string().min(1, "Choose a child"),
  accessCode: z
    .string()
    .regex(/^[A-Z0-9]{6}$/, "Enter the 6-character access code"),
});

export type JoinClassForm = z.infer<typeof joinClassSchema>;
