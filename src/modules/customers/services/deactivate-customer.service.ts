import "server-only";

import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/modules/identity/services/route-protection.service";

import type { DeactivateCustomerInput } from "../schemas/deactivate-customer.schema";

export async function deactivateCustomer(input: DeactivateCustomerInput) {
  await requirePermission("customers.manage");

  const supabase = await createClient();

  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .select("id, is_active")
    .eq("id", input.customer_id)
    .is("deleted_at", null)
    .maybeSingle();

  if (customerError) {
    throw new Error("No se pudo verificar el cliente.");
  }

  if (!customer) {
    throw new Error("El cliente no existe o ya no está disponible.");
  }

  if (!customer.is_active) {
    throw new Error("El cliente ya se encuentra desactivado.");
  }

  const { data, error } = await supabase
    .from("customers")
    .update({ is_active: false })
    .eq("id", input.customer_id)
    .eq("is_active", true)
    .is("deleted_at", null)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error("No se pudo desactivar el cliente.");
  }

  if (!data) {
    throw new Error(
      "El cliente fue modificado. Actualiza la página e inténtalo nuevamente.",
    );
  }

  return data;
}
