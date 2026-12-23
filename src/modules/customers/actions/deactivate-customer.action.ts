"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/modules/identity/services/route-protection.service";

import { deactivateCustomerSchema } from "../schemas/deactivate-customer.schema";
import { deactivateCustomer } from "../services/deactivate-customer.service";

export interface DeactivateCustomerActionResult {
  success: boolean;
  message: string;
}

export async function deactivateCustomerAction(
  customerId: string,
): Promise<DeactivateCustomerActionResult> {
  await requirePermission("customers.manage");

  const parsed = deactivateCustomerSchema.safeParse({
    customer_id: customerId,
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "El identificador del cliente no es válido.",
    };
  }

  try {
    const customer = await deactivateCustomer(parsed.data);

    revalidatePath("/workspace/customers");
    revalidatePath(`/workspace/customers/${customer.id}`);
    revalidatePath(`/workspace/customers/${customer.id}/appointments`);
    revalidatePath(`/workspace/customers/${customer.id}/payments`);
    revalidatePath(`/workspace/customers/${customer.id}/notes`);
    revalidatePath(`/workspace/customers/${customer.id}/account`);
    revalidatePath(`/workspace/customers/${customer.id}/edit`);

    return {
      success: true,
      message: "Cliente desactivado correctamente.",
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Ocurrió un error al desactivar el cliente.",
    };
  }
}
