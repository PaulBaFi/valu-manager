import { z } from "zod";

export const deactivateCustomerSchema = z.object({
  customer_id: z.string().uuid("Identificador de cliente inválido."),
});

export type DeactivateCustomerInput = z.infer<typeof deactivateCustomerSchema>;
