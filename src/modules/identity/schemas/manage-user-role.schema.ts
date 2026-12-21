import { z } from "zod";

export const manageUserRoleSchema = z.object({
  userId: z.string().uuid("Usuario no válido."),
  roleId: z.string().uuid("Rol no válido."),
  operation: z.enum(["assign", "revoke"]),
});

export type ManageUserRoleInput = z.infer<typeof manageUserRoleSchema>;
