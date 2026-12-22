import "server-only";

import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/modules/identity/services/route-protection.service";

import {
  RECURRENT_CUSTOMER_MIN_COMPLETED_APPOINTMENTS,
  type GetRecurrentCustomersInput,
  type RecurrentCustomersResult,
} from "../types/customer-recurrence.types";

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 50;

function normalizeSearch(value: string): string {
  return value
    .trim()
    .replace(/[^\p{L}\p{N}\s@.+-]/gu, " ")
    .replace(/\s+/g, " ");
}

export async function getRecurrentCustomersCount(): Promise<number> {
  await requirePermission("customers.view");

  const supabase = await createClient();

  const { count, error } = await supabase
    .from("vw_customer_360")
    .select("id", { count: "exact", head: true })
    .gte(
      "completed_appointments",
      RECURRENT_CUSTOMER_MIN_COMPLETED_APPOINTMENTS,
    );

  if (error) {
    throw new Error(
      "No se pudo consultar la cantidad de clientes recurrentes.",
    );
  }

  return count ?? 0;
}

export async function getRecurrentCustomers({
  search = "",
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
}: GetRecurrentCustomersInput = {}): Promise<RecurrentCustomersResult> {
  await requirePermission("customers.view");

  const supabase = await createClient();

  const normalizedSearch = normalizeSearch(search);

  const safePage = Math.max(1, Math.floor(page));
  const safePageSize = Math.min(
    Math.max(1, Math.floor(pageSize)),
    MAX_PAGE_SIZE,
  );

  const from = (safePage - 1) * safePageSize;
  const to = from + safePageSize - 1;

  let query = supabase
    .from("vw_customer_360")
    .select(
      `
        id,
        first_name,
        last_name,
        phone,
        email,
        appointment_count,
        completed_appointments,
        last_appointment
      `,
      { count: "exact" },
    )
    .gte(
      "completed_appointments",
      RECURRENT_CUSTOMER_MIN_COMPLETED_APPOINTMENTS,
    )
    .order("completed_appointments", { ascending: false })
    .order("last_appointment", {
      ascending: false,
      nullsFirst: false,
    });

  if (normalizedSearch) {
    const term = `%${normalizedSearch}%`;

    query = query.or(
      [
        `first_name.ilike.${term}`,
        `last_name.ilike.${term}`,
        `phone.ilike.${term}`,
        `email.ilike.${term}`,
      ].join(","),
    );
  }

  const { data, error, count } = await query.range(from, to);

  if (error) {
    throw new Error("No se pudieron consultar los clientes recurrentes.");
  }

  const total = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / safePageSize));

  return {
    customers: data ?? [],
    total,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
  };
}
