import { z } from "zod";

export const createCustomerNoteSchema = z.object({
  customer_id: z.string().uuid("Cliente no válido."),
  note: z
    .string()
    .trim()
    .min(3, "La observación debe tener al menos 3 caracteres.")
    .max(2000, "La observación no puede superar los 2000 caracteres."),
});

export type CreateCustomerNoteInput = z.infer<typeof createCustomerNoteSchema>;
