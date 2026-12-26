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
      .select("appointment_service_id")
      .eq("specialist_id", specialist.id);

    if (assignmentsError) {
      throw new Error("No se pudieron consultar las citas asignadas.");
    }

    const assignedServiceIds = [
      ...new Set(
        (assignments ?? [])
          .map((item) => item.appointment_service_id)
          .filter((id): id is string => Boolean(id)),
      ),
    ];

    if (assignedServiceIds.length === 0) {
      return null;
    }

    const { data: assignedServices, error: assignedServicesError } = await admin
      .from("appointment_services")
      .select("id,appointment_id")
      .in("id", assignedServiceIds);

    if (assignedServicesError) {
      throw new Error("No se pudieron verificar las citas asignadas.");
    }

    allowedAppointmentIds = [
      ...new Set(
        (assignedServices ?? [])
          .map((item) => item.appointment_id)
          .filter((id): id is string => Boolean(id)),
      ),
    ];

    if (allowedAppointmentIds.length === 0) {
      return null;
    }
  }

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

  if (!canViewAllAppointments && (!appointments || appointments.length === 0)) {
    return null;
  }

  const { data: customer, error: customerError } = await admin
    .from("customers")
    .select("id,first_name,last_name,phone,email,is_active")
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

  const appointmentIds = appointments.map((item) => item.id);

  const { data: appointmentServices, error: servicesError } = await admin
    .from("appointment_services")
    .select("id,appointment_id,service_id")
    .in("appointment_id", appointmentIds);

  if (servicesError) {
    throw new Error("No se pudieron consultar los servicios de las citas.");
  }

  const serviceIds = [
    ...new Set(
      (appointmentServices ?? [])
        .map((item) => item.service_id)
        .filter((id): id is string => Boolean(id)),
    ),
  ];

  const { data: serviceCatalog, error: serviceCatalogError } =
    serviceIds.length > 0
      ? await admin.from("services").select("id,name").in("id", serviceIds)
      : { data: [], error: null };

  if (serviceCatalogError) {
    throw new Error("No se pudo consultar el catálogo de servicios.");
  }

  const appointmentServiceIds = (appointmentServices ?? []).map(
    (item) => item.id,
  );

  const { data: specialistAssignments, error: specialistsError } =
    appointmentServiceIds.length > 0
      ? await admin
          .from("appointment_specialists")
          .select("appointment_service_id,specialist_id")
          .in("appointment_service_id", appointmentServiceIds)
      : { data: [], error: null };

  if (specialistsError) {
    throw new Error("No se pudieron consultar los especialistas.");
  }

  const specialistIds = [
    ...new Set(
      (specialistAssignments ?? [])
        .map((item) => item.specialist_id)
        .filter((id): id is string => Boolean(id)),
    ),
  ];

  const { data: specialistRows, error: specialistRowsError } =
    specialistIds.length > 0
      ? await admin
          .from("specialists")
          .select("id,first_name,last_name")
          .in("id", specialistIds)
      : { data: [], error: null };

  if (specialistRowsError) {
    throw new Error("No se pudo consultar el directorio de especialistas.");
  }

  const serviceNameById = new Map(
    (serviceCatalog ?? []).map((item) => [item.id, item.name]),
  );

  const specialistNameById = new Map(
    (specialistRows ?? []).map((item) => [
      item.id,
      `${item.first_name} ${item.last_name}`.trim(),
    ]),
  );

  const result: CustomerAppointment[] = appointments.map((appointment) => {
    const appointmentServiceRows = (appointmentServices ?? []).filter(
      (item) => item.appointment_id === appointment.id,
    );

    const services = appointmentServiceRows
      .map((item) =>
        item.service_id ? serviceNameById.get(item.service_id) : undefined,
      )
      .filter((name): name is string => Boolean(name));

    const currentServiceIds = appointmentServiceRows.map((item) => item.id);

    const specialists = (specialistAssignments ?? [])
      .filter((item) =>
        currentServiceIds.includes(item.appointment_service_id ?? ""),
      )
      .map((item) =>
        item.specialist_id
          ? specialistNameById.get(item.specialist_id)
          : undefined,
      )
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
