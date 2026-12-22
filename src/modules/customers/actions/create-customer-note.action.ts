"use server";

import { revalidatePath } from "next/cache";

import { createCustomerNoteSchema } from "../schemas/customer-note.schema";
import { createCustomerNote } from "../services/customer-notes.service";

import type { CustomerNoteActionState } from "../types/customer-note.types";

export async function createCustomerNoteAction(
  _previousState: CustomerNoteActionState,
  formData: FormData,
): Promise<CustomerNoteActionState> {
  const parsed = createCustomerNoteSchema.safeParse({
    customer_id: formData.get("customer_id"),
    note: formData.get("note"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Revisa el contenido de la observación.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await createCustomerNote(parsed.data);

    revalidatePath(`/workspace/customers/${parsed.data.customer_id}/notes`);

    return {
      success: true,
      message: "Observación registrada correctamente.",
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Ocurrió un error al registrar la observación.",
    };
  }
}
