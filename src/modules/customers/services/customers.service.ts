import "server-only";

import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/modules/identity/services/route-protection.service";

import type {
  CustomersResult,
  GetCustomersInput,
} from "../types/customer.types";

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 50;

export async function getCustomers({
  search = "",
  status = "all",
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
}: GetCustomersInput = {}): Promise<CustomersResult> {
  // Validar sesión activa y permiso.
  await requirePermission("customers.view");

  const supabase = await createClient();

  const normalizedSearch = search
    .trim()
    .replace(/[,%()\\]/g, " ")
    .replace(/\s+/g, " ");

  const safePage = Math.max(1, Math.floor(page));
  const safePageSize = Math.min(
    Math.max(1, Math.floor(pageSize)),
    MAX_PAGE_SIZE,
  );

  const from = (safePage - 1) * safePageSize;
  const to = from + safePageSize - 1;

  let query = supabase
    .from("customers")
    .select(
      `
        id,
        profile_id,
        first_name,
        last_name,
        document_type,
        document_number,
        phone,
        email,
        birth_date,
        notes,
        source,
        is_active,
        created_at,
        updated_at,
        deleted_at
      `,
      { count: "exact" },
    )
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (status === "active") {
    query = query.eq("is_active", true);
  }

  if (status === "inactive") {
    query = query.eq("is_active", false);
  }

  if (normalizedSearch) {
    const term = `%${normalizedSearch}%`;

    query = query.or(
      [
        `first_name.ilike.${term}`,
        `last_name.ilike.${term}`,
        `document_number.ilike.${term}`,
        `phone.ilike.${term}`,
        `email.ilike.${term}`,
      ].join(","),
    );
  }

  const { data, error, count } = await query.range(from, to);

  if (error) {
    throw new Error("No se pudieron consultar los clientes.");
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
