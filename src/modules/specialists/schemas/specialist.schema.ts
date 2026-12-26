import { z } from "zod";

export const specialistSchema = z.object({
  id: z.string().uuid().optional(),
  first_name: z
    .string()
    .trim()
    .min(2, "Ingresa al menos 2 caracteres.")
    .max(100),
  last_name: z
    .string()
    .trim()
    .min(2, "Ingresa al menos 2 caracteres.")
    .max(100),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  email: z
    .string()
    .trim()
    .email("Correo inválido.")
    .max(255)
    .optional()
    .or(z.literal("")),
  employment_type: z.enum(["employee", "independent"]),
  bio: z.string().trim().max(2000).optional().or(z.literal("")),
  specialty_ids: z.array(z.string().uuid()).default([]),
  service_ids: z.array(z.string().uuid()).default([]),
});

export type SpecialistInput = z.output<typeof specialistSchema>;

export const scheduleSchema = z
  .object({
    specialist_id: z.string().uuid(),
    weekday: z.coerce.number().int().min(0).max(6),
    start_time: z.string().regex(/^\d{2}:\d{2}$/),
    end_time: z.string().regex(/^\d{2}:\d{2}$/),
    break_start: z.string().optional().or(z.literal("")),
    break_end: z.string().optional().or(z.literal("")),
    is_available: z.boolean(),
  })
  .refine((v) => v.start_time < v.end_time, {
    path: ["end_time"],
    message: "La hora inicial debe ser anterior a la final.",
  })
  .refine((v) => Boolean(v.break_start) === Boolean(v.break_end), {
    path: ["break_end"],
    message: "Completa ambas horas del descanso.",
  });

export const exceptionSchema = z.object({
  specialist_id: z.string().uuid(),
  exception_date: z.string().date(),
  exception_type: z.enum([
    "unavailable",
    "custom_hours",
    "holiday",
    "vacation",
    "leave",
    "blocked",
  ]),
  start_time: z.string().optional().or(z.literal("")),
  end_time: z.string().optional().or(z.literal("")),
  reason: z.string().trim().max(500).optional().or(z.literal("")),
});
