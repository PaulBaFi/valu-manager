import "server-only";

import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/modules/identity/services/route-protection.service";

import type {
  CustomersResult,
  GetCustomersInput,
} from "../types/customer.types";

const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 50;

function normalizeSearch(value: string): string {
  return value
    .trim()
    .replace(/[^\p{L}\p{N}\s@.+-]/gu, " ")
    .replace(/\s+/g, " ");
}

function buildSearchFilter(search: string): string {
  const term = `%${search}%`;
  const tokens = search.split(" ").filter(Boolean);

  const nameFilter =
    tokens.length > 1
      ? `and(${tokens
          .map(
            (token) =>
              `or(first_name.ilike.%${token}%,last_name.ilike.%${token}%)`,
          )
          .join(",")})`
      : `first_name.ilike.${term},last_name.ilike.${term}`;

  return [
    nameFilter,
    `document_number.ilike.${term}`,
    `phone.ilike.${term}`,
    `email.ilike.${term}`,
  ].join(",");
}

export async function getCustomers({
  search = "",
  status = "all",
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
}: GetCustomersInput = {}): Promise<CustomersResult> {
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
    query = query.or(buildSearchFilter(normalizedSearch));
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
