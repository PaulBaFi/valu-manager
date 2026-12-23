import { z } from "zod";

export const linkCustomerAccountSchema = z.object({
  customer_id: z.string().uuid("Cliente no válido."),
  profile_id: z.string().uuid("Cuenta de usuario no válida."),
});

export type LinkCustomerAccountInput = z.infer<
  typeof linkCustomerAccountSchema
>;
