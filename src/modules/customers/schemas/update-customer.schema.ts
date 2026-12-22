import { z } from "zod";

export const updateCustomerSchema = z
  .object({
    id: z.string().uuid("Identificador de cliente inválido."),

    first_name: z
      .string()
      .trim()
      .min(2, "Ingresa al menos 2 caracteres.")
      .max(100, "Máximo 100 caracteres."),

    last_name: z
      .string()
      .trim()
      .min(2, "Ingresa al menos 2 caracteres.")
      .max(100, "Máximo 100 caracteres."),

    document_type: z
      .enum(["DNI", "CE", "PASSPORT", "RUC"])
      .optional()
      .or(z.literal("")),

    document_number: z
      .string()
      .trim()
      .max(30, "Máximo 30 caracteres.")
      .optional(),

    phone: z.string().trim().max(30, "Máximo 30 caracteres.").optional(),

    email: z
      .string()
      .trim()
      .email("Ingresa un correo válido.")
      .max(255)
      .or(z.literal("")),

    birth_date: z.string().optional(),

    notes: z.string().trim().max(2000, "Máximo 2000 caracteres.").optional(),
  })
  .superRefine((data, ctx) => {
    const documentType = data.document_type || "";
    const documentNumber = data.document_number?.trim() || "";

    if (documentType && !documentNumber) {
      ctx.addIssue({
        code: "custom",
        path: ["document_number"],
        message: "Ingresa el número de documento.",
      });
    }

    if (!documentType && documentNumber) {
      ctx.addIssue({
        code: "custom",
        path: ["document_type"],
        message: "Selecciona el tipo de documento.",
      });
    }
  })
  .transform((data) => ({
    ...data,
    document_type: data.document_type || null,
    document_number: data.document_number?.trim() || null,
    phone: data.phone || null,
    email: data.email || null,
    birth_date: data.birth_date || null,
    notes: data.notes || null,
  }));

export type UpdateCustomerInput = z.output<typeof updateCustomerSchema>;
