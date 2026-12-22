import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { requirePermission } from "@/modules/identity/services/route-protection.service";
import type { Database } from "@/types/database.types";

type CustomerHistoryRecord =
  Database["public"]["Views"]["vw_service_history"]["Row"];

type CustomerHistoryProfile = Pick<
  Database["public"]["Tables"]["customers"]["Row"],
  | "id"
  | "first_name"
  | "last_name"
  | "phone"
  | "email"
  | "document_type"
  | "document_number"
  | "is_active"
  | "created_at"
>;

export interface CustomerHistoryResult {
  customer: CustomerHistoryProfile;
  sessions: CustomerHistoryRecord[];
  total: number;
}

const HISTORY_LIMIT = 100;

export async function getCustomerHistory(
  customerId: string,
): Promise<CustomerHistoryResult | null> {
  const context = await requirePermission("customers.view");

  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      customerId,
    );

  if (!isUuid) {
    return null;
  }

  const admin = createAdminClient();

  // Consultar el cliente sin excluir los desactivados.
  // Así se conserva el acceso a su historial.
  const { data: customer, error: customerError } = await admin
    .from("customers")
    .select(
      `
        id,
        first_name,
        last_name,
        phone,
        email,
        document_type,
        document_number,
        is_active,
        created_at
      `,
    )
    .eq("id", customerId)
    .maybeSingle();

  if (customerError) {
    throw new Error("No se pudo consultar el cliente.");
  }

  if (!customer) {
    return null;
  }

  let query = admin
    .from("vw_service_history")
    .select(
      `
        session_id,
        customer_id,
        customer_name,
        specialist_id,
        specialist_name,
        service_name,
        started_at,
        finished_at,
        status,
        result_notes
      `,
      { count: "exact" },
    )
    .eq("customer_id", customerId)
    .order("started_at", {
      ascending: false,
      nullsFirst: false,
    })
    .limit(HISTORY_LIMIT);

  // Los especialistas solamente pueden consultar sus propias atenciones.
  // Administradores y recepcionistas pueden consultar todo el historial.
  const canViewAllHistory =
    context.roles.includes("admin") || context.roles.includes("receptionist");

  if (!canViewAllHistory) {
    const { data: specialist, error: specialistError } = await admin
      .from("specialists")
      .select("id")
      .eq("profile_id", context.userId)
      .maybeSingle();

    if (specialistError) {
      throw new Error("No se pudo verificar el especialista.");
    }

    if (!specialist) {
      return {
        customer,
        sessions: [],
        total: 0,
      };
    }

    query = query.eq("specialist_id", specialist.id);
  }

  const { data: sessions, error: sessionsError, count } = await query;

  if (sessionsError) {
    throw new Error("No se pudo consultar el historial de atención.");
  }

  return {
    customer,
    sessions: sessions ?? [],
    total: count ?? 0,
  };
}
