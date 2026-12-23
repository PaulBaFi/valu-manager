"use server";

import { revalidatePath } from "next/cache";

import { requirePermission } from "@/modules/identity/services/route-protection.service";

import { linkCustomerAccountSchema } from "../schemas/link-customer-account.schema";
import { linkCustomerAccount } from "../services/customer-account.service";

import type { CustomerAccountActionState } from "../types/customer-account.types";

function isRedirectError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof error.digest === "string" &&
    error.digest.startsWith("NEXT_REDIRECT")
  );
}

export async function linkCustomerAccountAction(
  _previousState: CustomerAccountActionState,
  formData: FormData,
): Promise<CustomerAccountActionState> {
  // Mantener las redirecciones de autorización fuera del bloque catch.
  await requirePermission("customers.manage");

  const parsed = linkCustomerAccountSchema.safeParse({
    customer_id: formData.get("customer_id"),
    profile_id: formData.get("profile_id"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Selecciona una cuenta de usuario válida.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await linkCustomerAccount(parsed.data);

    revalidatePath("/workspace/customers");
    revalidatePath(`/workspace/customers/${parsed.data.customer_id}`);
    revalidatePath(`/workspace/customers/${parsed.data.customer_id}/account`);

    return {
      success: true,
      message: "La cuenta se vinculó correctamente al cliente.",
    };
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "No se pudo vincular la cuenta.",
    };
  }
}
