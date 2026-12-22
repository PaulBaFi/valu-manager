import "server-only";

import { createClient } from "@/lib/supabase/server";
import { requirePermission } from "@/modules/identity/services/route-protection.service";

import type { UpdateCustomerInput } from "../schemas/update-customer.schema";

export async function updateCustomer(input: UpdateCustomerInput) {
  await requirePermission("customers.manage");

  const supabase = await createClient();

  const { data: existingCustomer, error: customerError } = await supabase
    .from("customers")
    .select("id")
    .eq("id", input.id)
    .is("deleted_at", null)
    .maybeSingle();

  if (customerError || !existingCustomer) {
    throw new Error("El cliente no existe o ya no está disponible.");
  }

  // Comprobar que el teléfono no pertenezca a otro cliente activo.
  if (input.phone) {
    const { data: existingPhone, error: phoneError } = await supabase
      .from("customers")
      .select("id")
      .eq("phone", input.phone)
      .neq("id", input.id)
      .is("deleted_at", null)
      .maybeSingle();

    if (phoneError) {
      throw new Error("No se pudo verificar el teléfono.");
    }

    if (existingPhone) {
      throw new Error("El teléfono ya está registrado en otro cliente.");
    }
  }

  // Comprobar el documento, respetando la restricción UNIQUE de la base de datos.
  if (input.document_type && input.document_number) {
    const { data: existingDocument, error: documentError } = await supabase
      .from("customers")
      .select("id")
      .eq("document_type", input.document_type)
      .eq("document_number", input.document_number)
      .neq("id", input.id)
      .maybeSingle();

    if (documentError) {
      throw new Error("No se pudo verificar el documento.");
    }

    if (existingDocument) {
      throw new Error("El documento ya está registrado en otro cliente.");
    }
  }

  const { data, error } = await supabase
    .from("customers")
    .update({
      first_name: input.first_name,
      last_name: input.last_name,
      document_type: input.document_type,
      document_number: input.document_number,
      phone: input.phone,
      email: input.email,
      birth_date: input.birth_date,
      notes: input.notes,
    })
    .eq("id", input.id)
    .is("deleted_at", null)
    .select("id")
    .maybeSingle();

  if (error) {
    if (error.code === "23505") {
      throw new Error(
        "Ya existe otro cliente con esos datos de identificación.",
      );
    }

    throw new Error("No se pudieron actualizar los datos del cliente.");
  }

  if (!data) {
    throw new Error("No se pudo encontrar el cliente para actualizarlo.");
  }

  return data;
}
