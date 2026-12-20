"use server";

import { forgotPasswordSchema } from "../schemas/forgot-password.schema";
import { sendPasswordRecoveryEmail } from "../services/forgot-password.service";
import type { ForgotPasswordState } from "../types/forgot-password.types";

export async function forgotPasswordAction(
  _previousState: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const result = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!result.success) {
    return {
      success: false,
      message: "Revisa el correo electrónico ingresado.",
      errors: result.error.flatten().fieldErrors,
    };
  }

  try {
    await sendPasswordRecoveryEmail(result.data.email);

    return {
      success: true,
      message:
        "Si el correo está registrado, recibirás instrucciones para restablecer tu contraseña.",
    };
  } catch {
    return {
      success: false,
      message: "No se pudo procesar la solicitud. Inténtalo nuevamente.",
    };
  }
}
