import { z } from "zod";

export const updateProfileSchema = z.object({
  firstName: z.string().trim().min(2, "Ingresa tus nombres."),
  lastName: z.string().trim().min(2, "Ingresa tus apellidos."),
  phone: z
    .string()
    .trim()
    .max(20, "El teléfono es demasiado largo.")
    .optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
