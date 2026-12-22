import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { requirePermission } from "@/modules/identity/services/route-protection.service";
import type { Database } from "@/types/database.types";

type CustomerRow = Pick<
  Database["public"]["Tables"]["customers"]["Row"],
  "id" | "first_name" | "last_name" | "phone" | "email" | "is_active"
>;

export interface CustomerAppointment {
  id: string;
  appointment_number: number;
  starts_at: string;
  ends_at: string;
  status: string | null;
  source: string | null;
  services: string[];
  specialists: string[];
}

export interface CustomerAppointmentsResult {
  customer: CustomerRow;
  appointments: CustomerAppointment[];
  total: number;
}

const APPOINTMENTS_LIMIT = 200;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getCustomerAppointments(
  customerId: string,
): Promise<CustomerAppointmentsResult | null> {
  const context = await requirePermission("appointments.view");

  if (!UUID_REGEX.test(customerId)) {
    return null;
  }

  const admin = createAdminClient();

  const canViewAllAppointments =
    context.roles.includes("admin") || context.roles.includes("receptionist");

  let allowedAppointmentIds: string[] | null = null;

  // Los especialistas solo pueden consultar citas que tengan asignadas.
  if (!canViewAllAppointments) {
    const { data: specialist, error: specialistError } = await admin
      .from("specialists")
      .select("id")
      .eq("profile_id", context.userId)
      .maybeSingle();

    if (specialistError) {
      throw new Error("No se pudo verificar el especialista.");
    }

    if (!specialist) {
      return null;
    }

    const { data: assignments, error: assignmentsError } = await admin
      .from("appointment_specialists")
      .select(
        "appointment_service_id, appointment_services!inner(appointment_id)",
      )
      .eq("specialist_id", specialist.id);

    if (assignmentsError) {
      throw new Error("No se pudieron consultar las citas asignadas.");
    }

    allowedAppointmentIds = [
      ...new Set(
        (assignments ?? [])
          .map((assignment) => {
            const service = assignment.appointment_services;

            if (Array.isArray(service)) {
              return service[0]?.appointment_id;
            }

            return service?.appointment_id;
          })
          .filter((id): id is string => typeof id === "string"),
      ),
    ];

    if (allowedAppointmentIds.length === 0) {
      return null;
    }
  }

  // Primero se comprueba que el usuario pueda consultar citas de este cliente.
  let appointmentsQuery = admin
    .from("appointments")
    .select(
      `
        id,
        appointment_number,
        starts_at,
        ends_at,
        status,
        source
      `,
    )
    .eq("customer_id", customerId)
    .order("starts_at", { ascending: false })
    .limit(APPOINTMENTS_LIMIT);

  if (allowedAppointmentIds !== null) {
    appointmentsQuery = appointmentsQuery.in("id", allowedAppointmentIds);
  }

  const { data: appointments, error: appointmentsError } =
    await appointmentsQuery;

  if (appointmentsError) {
    throw new Error("No se pudieron consultar las citas del cliente.");
  }

  // No revelar datos del cliente a un especialista sin citas asignadas.
  if (!canViewAllAppointments && (!appointments || appointments.length === 0)) {
    return null;
  }

  // Solo después de validar el acceso se consultan los datos del cliente.
  const { data: customer, error: customerError } = await admin
    .from("customers")
    .select("id, first_name, last_name, phone, email, is_active")
    .eq("id", customerId)
    .maybeSingle();

  if (customerError) {
    throw new Error("No se pudo consultar el cliente.");
  }

  if (!customer) {
    return null;
  }

  if (!appointments || appointments.length === 0) {
    return {
      customer,
      appointments: [],
      total: 0,
    };
  }

  const appointmentIds = appointments.map((appointment) => appointment.id);

  const { data: appointmentServices, error: servicesError } = await admin
    .from("appointment_services")
    .select("id, appointment_id, services(name)")
    .in("appointment_id", appointmentIds);

  if (servicesError) {
    throw new Error("No se pudieron consultar los servicios de las citas.");
  }

  const appointmentServiceIds = (appointmentServices ?? []).map(
    (service) => service.id,
  );

  const { data: specialistAssignments, error: specialistsError } =
    appointmentServiceIds.length > 0
      ? await admin
          .from("appointment_specialists")
          .select("appointment_service_id, specialists(first_name, last_name)")
          .in("appointment_service_id", appointmentServiceIds)
      : { data: [], error: null };

  if (specialistsError) {
    throw new Error("No se pudieron consultar los especialistas.");
  }

  const result: CustomerAppointment[] = appointments.map((appointment) => {
    const services = (appointmentServices ?? [])
      .filter((service) => service.appointment_id === appointment.id)
      .map((service) => {
        const relation = service.services;

        if (Array.isArray(relation)) {
          return relation[0]?.name;
        }

        return relation?.name;
      })
      .filter((name): name is string => Boolean(name));

    const serviceIds = (appointmentServices ?? [])
      .filter((service) => service.appointment_id === appointment.id)
      .map((service) => service.id);

    const specialists = (specialistAssignments ?? [])
      .filter((assignment) =>
        serviceIds.includes(assignment.appointment_service_id ?? ""),
      )
      .map((assignment) => {
        const relation = assignment.specialists;
        const specialist = Array.isArray(relation) ? relation[0] : relation;

        if (!specialist) {
          return null;
        }

        return `${specialist.first_name} ${specialist.last_name}`.trim();
      })
      .filter((name): name is string => Boolean(name));

    return {
      ...appointment,
      services: [...new Set(services)],
      specialists: [...new Set(specialists)],
    };
  });

  return {
    customer,
    appointments: result,
    total: result.length,
  };
}
