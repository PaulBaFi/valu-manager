"use server";

import { revalidatePath } from "next/cache";
import {
  specialistSchema,
  scheduleSchema,
  exceptionSchema,
} from "../schemas/specialist.schema";

import {
  saveSpecialist,
  setSpecialistStatus,
  addSchedule,
  removeSchedule,
  addException,
  removeException,
} from "../services/specialists.service";
import type { SpecialistFormState } from "../types/specialist.types";

export async function saveSpecialistAction(
  _prev: SpecialistFormState,
  fd: FormData,
): Promise<SpecialistFormState> {
  const parsed = specialistSchema.safeParse({
    id: fd.get("id") || undefined,
    first_name: fd.get("first_name"),
    last_name: fd.get("last_name"),
    phone: fd.get("phone"),
    email: fd.get("email"),
    employment_type: fd.get("employment_type"),
    bio: fd.get("bio"),
    specialty_ids: fd.getAll("specialty_ids").map(String),
    service_ids: fd.getAll("service_ids").map(String),
  });

  if (!parsed.success)
    return {
      success: false,
      message: "Revisa los campos del formulario.",
      errors: parsed.error.flatten().fieldErrors,
    };

  try {
    const id = await saveSpecialist(parsed.data);
    revalidatePath("/workspace/specialists");
    revalidatePath(`/workspace/specialists/${id}`);

    return {
      success: true,
      message: "Especialista guardado correctamente.",
      specialistId: id,
    };
  } catch (e) {
    return {
      success: false,
      message:
        e instanceof Error ? e.message : "No se pudo guardar el especialista.",
    };
  }
}

export async function toggleSpecialistAction(id: string, active: boolean) {
  await setSpecialistStatus(id, active);
  revalidatePath("/workspace/specialists");
  revalidatePath(`/workspace/specialists/${id}`);
}

export async function addScheduleAction(fd: FormData) {
  const p = scheduleSchema.safeParse({
    specialist_id: fd.get("specialist_id"),
    weekday: fd.get("weekday"),
    start_time: fd.get("start_time"),
    end_time: fd.get("end_time"),
    break_start: fd.get("break_start"),
    break_end: fd.get("break_end"),
    is_available: fd.get("is_available") === "on",
  });

  if (!p.success)
    throw new Error(p.error.issues[0]?.message ?? "Horario inválido.");

  await addSchedule(p.data);
  revalidatePath(`/workspace/specialists/${p.data.specialist_id}`);
}

export async function removeScheduleAction(id: string, specialistId: string) {
  await removeSchedule(id);
  revalidatePath(`/workspace/specialists/${specialistId}`);
}

export async function addExceptionAction(fd: FormData) {
  const p = exceptionSchema.safeParse({
    specialist_id: fd.get("specialist_id"),
    exception_date: fd.get("exception_date"),
    exception_type: fd.get("exception_type"),
    start_time: fd.get("start_time"),
    end_time: fd.get("end_time"),
    reason: fd.get("reason"),
  });

  if (!p.success)
    throw new Error(p.error.issues[0]?.message ?? "Excepción inválida.");

  await addException(p.data);
  revalidatePath(`/workspace/specialists/${p.data.specialist_id}`);
}

export async function removeExceptionAction(id: string, specialistId: string) {
  await removeException(id);
  revalidatePath(`/workspace/specialists/${specialistId}`);
}
