"use server";

import { revalidatePath } from "next/cache";

import { updateCustomerSchema } from "../schemas/update-customer.schema";
import { updateCustomer } from "../services/update-customer.service";

import type { CustomerActionState } from "../types/customer-action.types";

export async function updateCustomerAction(
  _previousState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const parsed = updateCustomerSchema.safeParse({
    id: formData.get("id"),
    first_name: formData.get("first_name"),
    last_name: formData.get("last_name"),
    document_type: formData.get("document_type"),
    document_number: formData.get("document_number"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    birth_date: formData.get("birth_date"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Revisa los campos del formulario.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const customer = await updateCustomer(parsed.data);

    revalidatePath("/workspace/customers");
    revalidatePath(`/workspace/customers/${customer.id}/edit`);

    return {
      success: true,
      message: "Los datos del cliente se actualizaron correctamente.",
      customerId: customer.id,
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Ocurrió un error al actualizar el cliente.",
    };
  }
}
