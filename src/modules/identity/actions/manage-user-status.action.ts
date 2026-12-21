"use server";

import { revalidatePath } from "next/cache";

import { manageUserStatusSchema } from "../schemas/manage-user-status.schema";
import { updateUserAccountStatus } from "../services/user-status.service";
import type { ManageUserStatusState } from "../types/user-status.types";

export async function manageUserStatusAction(
  _previousState: ManageUserStatusState,
  formData: FormData,
): Promise<ManageUserStatusState> {
  const parsed = manageUserStatusSchema.safeParse({
    userId: formData.get("userId"),
    operation: formData.get("operation"),
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Los datos enviados no son válidos.",
    };
  }

  const { userId, operation } = parsed.data;
  const isActive = operation === "activate";

  try {
    await updateUserAccountStatus(userId, isActive);

    revalidatePath("/workspace/admin/users");

    return {
      success: true,
      message: isActive
        ? "Cuenta activada correctamente."
        : "Cuenta desactivada correctamente.",
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "No se pudo actualizar la cuenta.",
    };
  }
}
