import "server-only";
import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/modules/identity/services/route-protection.service";
import type {
  SpecialistOptions,
  SpecialistListItem,
} from "../types/specialist.types";
import type { SpecialistInput } from "../schemas/specialist.schema";

type SpecialistRelationRow = {
  specialist_id: string;
  specialties: { name: string } | { name: string }[] | null;
};

type SpecialistServiceRelationRow = {
  specialist_id: string;
  services: { name: string } | { name: string }[] | null;
};

export async function getSpecialists(
  search = "",
  status: "all" | "active" | "inactive" = "all",
) {
  await requirePermission("specialists.view");

  const db = await createClient();

  let query = db
    .from("specialists")
    .select("*")
    .order("created_at", { ascending: false });

  if (status === "active") query = query.eq("is_active", true);
  if (status === "inactive") query = query.eq("is_active", false);

  const term = search.trim().replace(/[,%()]/g, " ");

  if (term) {
    query = query.or(
      `first_name.ilike.%${term}%,last_name.ilike.%${term}%,email.ilike.%${term}%,phone.ilike.%${term}%`,
    );
  }

  const { data, error } = await query;

  if (error) {
    throw new Error("No se pudieron consultar los especialistas.");
  }

  const rows = data ?? [];

  if (!rows.length) return [] as SpecialistListItem[];

  const ids = rows.map((row) => row.id);

  const [sp, sv, productivity] = await Promise.all([
    db
      .from("specialist_specialties")
      .select("specialist_id,specialties(name)")
      .in("specialist_id", ids),

    db
      .from("specialist_services")
      .select("specialist_id,services(name)")
      .eq("is_active", true)
      .in("specialist_id", ids),

    db
      .from("vw_specialist_productivity")
      .select("specialist_id,completed_sessions")
      .in("specialist_id", ids),
  ]);

  if (sp.error || sv.error || productivity.error) {
    throw new Error("No se pudieron cargar las asociaciones de especialistas.");
  }

  const specialtyRows = (sp.data ?? []) as unknown as SpecialistRelationRow[];
  const serviceRows = (sv.data ??
    []) as unknown as SpecialistServiceRelationRow[];

  return rows.map((row) => ({
    ...row,

    specialties: specialtyRows
      .filter((item) => item.specialist_id === row.id)
      .map((item) => {
        const relation = item.specialties;
        return Array.isArray(relation)
          ? (relation[0]?.name ?? "")
          : (relation?.name ?? "");
      })
      .filter(Boolean),

    services: serviceRows
      .filter((item) => item.specialist_id === row.id)
      .map((item) => {
        const relation = item.services;
        return Array.isArray(relation)
          ? (relation[0]?.name ?? "")
          : (relation?.name ?? "");
      })
      .filter(Boolean),

    completedSessions:
      productivity.data?.find((item) => item.specialist_id === row.id)
        ?.completed_sessions ?? 0,
  })) as SpecialistListItem[];
}

export async function getSpecialistOptions(): Promise<SpecialistOptions> {
  await requirePermission("specialists.manage");

  const db = await createClient();

  const [specialties, services] = await Promise.all([
    db
      .from("specialties")
      .select("id,name")
      .eq("is_active", true)
      .order("name"),

    db.from("services").select("id,name").eq("is_active", true).order("name"),
  ]);

  if (specialties.error || services.error) {
    throw new Error("No se pudieron cargar especialidades y servicios.");
  }

  return {
    specialties: specialties.data ?? [],
    services: services.data ?? [],
  };
}

export async function getSpecialistDetail(id: string) {
  await requirePermission("specialists.view");

  const db = await createClient();

  const { data: specialist, error } = await db
    .from("specialists")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error || !specialist) return null;

  const [specialties, services, schedules, exceptions, history, productivity] =
    await Promise.all([
      db
        .from("specialist_specialties")
        .select("specialty_id")
        .eq("specialist_id", id),

      db
        .from("specialist_services")
        .select("service_id")
        .eq("specialist_id", id)
        .eq("is_active", true),

      db
        .from("specialist_schedules")
        .select("*")
        .eq("specialist_id", id)
        .order("weekday"),

      db
        .from("schedule_exceptions")
        .select("*")
        .eq("specialist_id", id)
        .order("exception_date", { ascending: false })
        .limit(50),

      db
        .from("vw_service_history")
        .select("*")
        .eq("specialist_id", id)
        .order("started_at", { ascending: false })
        .limit(100),

      db
        .from("vw_specialist_productivity")
        .select("*")
        .eq("specialist_id", id)
        .maybeSingle(),
    ]);

  if (
    [specialties, services, schedules, exceptions, history, productivity].some(
      (result) => result.error,
    )
  ) {
    throw new Error("No se pudo cargar la ficha del especialista.");
  }

  return {
    specialist,
    specialtyIds: specialties.data ?? [],
    serviceIds: services.data ?? [],
    schedules: schedules.data ?? [],
    exceptions: exceptions.data ?? [],
    history: history.data ?? [],
    productivity: productivity.data,
  };
}

export async function saveSpecialist(input: SpecialistInput) {
  await requirePermission("specialists.manage");

  const db = await createClient();

  const values = {
    first_name: input.first_name,
    last_name: input.last_name,
    phone: input.phone || null,
    email: input.email || null,
    employment_type: input.employment_type,
    bio: input.bio || null,
  };

  const saved = input.id
    ? await db
        .from("specialists")
        .update(values)
        .eq("id", input.id)
        .select("id")
        .single()
    : await db.from("specialists").insert(values).select("id").single();

  if (saved.error) {
    throw new Error("No se pudo guardar el especialista.");
  }

  const id = saved.data.id;

  const [deletedSpecialties, deletedServices] = await Promise.all([
    db.from("specialist_specialties").delete().eq("specialist_id", id),
    db.from("specialist_services").delete().eq("specialist_id", id),
  ]);

  if (deletedSpecialties.error || deletedServices.error) {
    throw new Error(
      "La ficha se guardó, pero no se pudieron actualizar las asociaciones.",
    );
  }

  const [insertedSpecialties, insertedServices] = await Promise.all([
    input.specialty_ids.length
      ? db.from("specialist_specialties").insert(
          input.specialty_ids.map((specialty_id) => ({
            specialist_id: id,
            specialty_id,
          })),
        )
      : Promise.resolve({ error: null }),

    input.service_ids.length
      ? db.from("specialist_services").insert(
          input.service_ids.map((service_id) => ({
            specialist_id: id,
            service_id,
            is_active: true,
          })),
        )
      : Promise.resolve({ error: null }),
  ]);

  if (insertedSpecialties.error || insertedServices.error) {
    throw new Error(
      "La ficha se guardó, pero falló la asignación de servicios o especialidades.",
    );
  }

  return id;
}

export async function setSpecialistStatus(id: string, active: boolean) {
  await requirePermission("specialists.manage");

  const db = await createClient();

  const { data, error } = await db
    .from("specialists")
    .update({ is_active: active })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    throw new Error("No se pudo cambiar el estado del especialista.");
  }
}

export async function addSchedule(input: {
  specialist_id: string;
  weekday: number;
  start_time: string;
  end_time: string;
  break_start?: string;
  break_end?: string;
  is_available: boolean;
}) {
  await requirePermission("calendar.manage");

  const db = await createClient();

  const { error } = await db.from("specialist_schedules").insert({
    ...input,
    break_start: input.break_start || null,
    break_end: input.break_end || null,
  });

  if (error) {
    throw new Error(
      "No se pudo guardar el horario. Verifica que no exista uno duplicado.",
    );
  }
}

export async function removeSchedule(id: string) {
  await requirePermission("calendar.manage");

  const db = await createClient();

  const { error } = await db.from("specialist_schedules").delete().eq("id", id);

  if (error) {
    throw new Error("No se pudo eliminar el horario.");
  }
}

export async function addException(input: {
  specialist_id: string;
  exception_date: string;
  exception_type: string;
  start_time?: string;
  end_time?: string;
  reason?: string;
}) {
  await requirePermission("calendar.manage");

  const db = await createClient();

  const { error } = await db.from("schedule_exceptions").insert({
    ...input,
    start_time: input.start_time || null,
    end_time: input.end_time || null,
    reason: input.reason || null,
  });

  if (error) {
    throw new Error("No se pudo registrar la excepción de agenda.");
  }
}

export async function removeException(id: string) {
  await requirePermission("calendar.manage");

  const db = await createClient();

  const { error } = await db.from("schedule_exceptions").delete().eq("id", id);

  if (error) {
    throw new Error("No se pudo eliminar la excepción.");
  }
}
