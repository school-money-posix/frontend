import * as z from "zod";

export const createClassSchema = z.object({
  name: z.string().trim().min(1, "Enter the class name"),
  school: z.string().trim().min(1, "Enter the school"),
  requiresApproval: z.boolean(),
});

export type CreateClassForm = z.infer<typeof createClassSchema>;
