import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { requirePermission } from "@/modules/identity/services/route-protection.service";

import type { CreateCustomerNoteInput } from "../schemas/customer-note.schema";
import type { CustomerNoteItem } from "../types/customer-note.types";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function getCustomerNotes(
  customerId: string,
): Promise<CustomerNoteItem[] | null> {
  await requirePermission("customers.manage");

  if (!UUID_REGEX.test(customerId)) {
    return null;
  }

  const admin = createAdminClient();

  const { data: customer, error: customerError } = await admin
    .from("customers")
    .select("id")
    .eq("id", customerId)
    .is("deleted_at", null)
    .maybeSingle();

  if (customerError) {
    throw new Error("No se pudo verificar el cliente.");
  }

  if (!customer) {
    return null;
  }

  const { data: notes, error: notesError } = await admin
    .from("customer_notes")
    .select("id, note, created_at, author_id")
    .eq("customer_id", customerId)
    .eq("visibility", "internal")
    .order("created_at", { ascending: false })
    .limit(200);

  if (notesError) {
    throw new Error("No se pudieron consultar las observaciones.");
  }

  const authorIds = [
    ...new Set(
      (notes ?? [])
        .map((item) => item.author_id)
        .filter((id): id is string => Boolean(id)),
    ),
  ];

  const authorNames = new Map<string, string>();

  if (authorIds.length > 0) {
    const { data: authors, error: authorsError } = await admin
      .from("profiles")
      .select("id, first_name, last_name")
      .in("id", authorIds);

    if (authorsError) {
      throw new Error("No se pudieron consultar los autores.");
    }

    for (const author of authors ?? []) {
      authorNames.set(
        author.id,
        `${author.first_name} ${author.last_name}`.trim(),
      );
    }
  }

  return (notes ?? []).map((item) => ({
    id: item.id,
    note: item.note,
    created_at: item.created_at,
    author_name: item.author_id
      ? authorNames.get(item.author_id) || "Usuario del sistema"
      : "Usuario del sistema",
  }));
}

export async function createCustomerNote(input: CreateCustomerNoteInput) {
  const context = await requirePermission("customers.manage");

  if (!UUID_REGEX.test(input.customer_id)) {
    throw new Error("El cliente seleccionado no es válido.");
  }

  const admin = createAdminClient();

  const { data: customer, error: customerError } = await admin
    .from("customers")
    .select("id")
    .eq("id", input.customer_id)
    .is("deleted_at", null)
    .maybeSingle();

  if (customerError) {
    throw new Error("No se pudo verificar el cliente.");
  }

  if (!customer) {
    throw new Error("El cliente no existe o ya no está disponible.");
  }

  const { data, error } = await admin
    .from("customer_notes")
    .insert({
      customer_id: input.customer_id,
      author_id: context.userId,
      note: input.note,
      visibility: "internal",
    })
    .select("id")
    .single();

  if (error || !data) {
    throw new Error("No se pudo registrar la observación.");
  }

  return data;
}
