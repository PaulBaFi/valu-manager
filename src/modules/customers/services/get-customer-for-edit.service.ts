import "server-only";

import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/modules/identity/services/route-protection.service";

import type { Customer } from "../types/customer.types";

export async function getCustomerForEdit(
  customerId: string,
): Promise<Customer | null> {
  await requirePermission("customers.manage");

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .eq("id", customerId)
    .is("deleted_at", null)
    .maybeSingle();

  if (error) {
    throw new Error("No se pudo consultar la información del cliente.");
  }

  return data;
}
