import { z } from "zod";

export const serviceSchema = z
  .object({
    id: z.string().uuid().optional(),
    category_id: z.string().uuid("Selecciona una categoría."),
    name: z.string().trim().min(2, "Ingresa al menos 2 caracteres.").max(150),
    description: z.string().trim().max(3000).optional().or(z.literal("")),
    pricing_type: z.enum(["fixed", "variable"]),
    base_price: z
      .number()
      .min(0, "El precio no puede ser negativo.")
      .nullable(),
    duration_minutes: z
      .number()
      .int()
      .min(5, "La duración mínima es 5 minutos.")
      .max(1440),
    buffer_minutes: z.number().int().min(0).max(240),
    image_url: z
      .string()
      .trim()
      .url("Ingresa una URL válida.")
      .max(2048)
      .optional()
      .or(z.literal("")),
    requires_consultation: z.boolean(),
    specialist_ids: z.array(z.string().uuid()).default([]),
  })
  .superRefine((value, ctx) => {
    if (
      value.pricing_type === "fixed" &&
      (value.base_price === null || value.base_price <= 0)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["base_price"],
        message:
          "Los servicios con precio fijo deben tener un precio mayor que cero.",
      });
    }
  });

export const categorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Ingresa al menos 2 caracteres.").max(100),
  description: z.string().trim().max(1000).optional().or(z.literal("")),
  sort_order: z.number().int().min(0).max(9999),
});

export type ServiceInput = z.output<typeof serviceSchema>;
export type CategoryInput = z.output<typeof categorySchema>;
