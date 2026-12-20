import { z } from "zod";

export const registerSchema = z
  .object({
    firstName: z.string().trim().min(2, "Ingresa tus nombres."),
    lastName: z.string().trim().min(2, "Ingresa tus apellidos."),
    email: z.string().trim().email("Correo electrónico inválido."),
    phone: z.string().trim().optional(),
    password: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden.",
    path: ["confirmPassword"],
  });

export type RegisterInput = z.infer<typeof registerSchema>;
