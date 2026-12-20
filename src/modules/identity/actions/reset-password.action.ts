"use server";

import { resetPasswordSchema } from "../schemas/reset-password.schema";
import { resetPassword } from "../services/reset-password.service";
import type { ResetPasswordState } from "../types/reset-password.types";

export async function resetPasswordAction(
  _previousState: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const result = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!result.success) {
    return {
      success: false,
      message: "Revisa los campos del formulario.",
      errors: result.error.flatten().fieldErrors,
    };
  }

  try {
    await resetPassword(result.data);

    return {
      success: true,
      message:
        "Tu contraseña fue actualizada correctamente. Ya puedes iniciar sesión.",
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "No se pudo actualizar la contraseña.",
    };
  }
}
