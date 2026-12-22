import "server-only";

import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/modules/identity/services/route-protection.service";

import type { CreateCustomerInput } from "../schemas/customer.schema";

export async function createCustomer(input: CreateCustomerInput) {
  await requirePermission("customers.manage");

  const supabase = await createClient();

  // Evitar clientes duplicados por teléfono.
  if (input.phone) {
    const { data: existingPhone, error: phoneError } = await supabase
      .from("customers")
      .select("id")
      .eq("phone", input.phone)
      .is("deleted_at", null)
      .maybeSingle();

    if (phoneError) {
      throw new Error("No se pudo verificar el teléfono.");
    }

    if (existingPhone) {
      throw new Error("Ya existe un cliente registrado con este teléfono.");
    }
  }

  // Evitar clientes duplicados por documento.
  if (input.document_type && input.document_number) {
    const { data: existingDocument, error: documentError } = await supabase
      .from("customers")
      .select("id")
      .eq("document_type", input.document_type)
      .eq("document_number", input.document_number)
      .is("deleted_at", null)
      .maybeSingle();

    if (documentError) {
      throw new Error("No se pudo verificar el documento.");
    }

    if (existingDocument) {
      throw new Error("Ya existe un cliente registrado con este documento.");
    }
  }

  const { data, error } = await supabase
    .from("customers")
    .insert({
      first_name: input.first_name,
      last_name: input.last_name,
      document_type: input.document_type,
      document_number: input.document_number,
      phone: input.phone,
      email: input.email,
      birth_date: input.birth_date,
      notes: input.notes,
      source: "manual",
      is_active: true,
    })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("Ya existe un cliente con esos datos de identificación.");
    }

    throw new Error("No se pudo registrar el cliente.");
  }

  return data;
}
