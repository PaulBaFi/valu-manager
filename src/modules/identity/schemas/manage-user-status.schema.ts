import { z } from "zod";

export const manageUserStatusSchema = z.object({
  userId: z.string().uuid("Usuario no válido."),
  operation: z.enum(["activate", "deactivate"]),
});

export type ManageUserStatusInput = z.infer<typeof manageUserStatusSchema>;
