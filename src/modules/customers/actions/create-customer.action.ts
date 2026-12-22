"use server";

import { revalidatePath } from "next/cache";

import { createCustomerSchema } from "../schemas/customer.schema";
import { createCustomer } from "../services/create-customer.service";

import type { CustomerActionState } from "../types/customer-action.types";

export async function createCustomerAction(
  _previousState: CustomerActionState,
  formData: FormData,
): Promise<CustomerActionState> {
  const parsed = createCustomerSchema.safeParse({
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
    const customer = await createCustomer(parsed.data);

    revalidatePath("/workspace/customers");

    return {
      success: true,
      message: "Cliente registrado correctamente.",
      customerId: customer.id,
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Ocurrió un error al registrar el cliente.",
    };
  }
}
